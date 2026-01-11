const jwt = require('jsonwebtoken');
const db = require('../models');

module.exports = (io) => {
  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const user = await db.User.findOne({
        where: { id: decoded.userId, is_active: true },
        include: [
          {
            model: db.Company,
            as: 'company',
            where: { is_active: true },
            required: true
          }
        ]
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.companyId = user.company_id;
      socket.user = user;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId} (Company: ${socket.companyId})`);

    // Join user-specific room
    socket.join(`user_${socket.userId}`);
    socket.join(`company_${socket.companyId}`);

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });

    // Chat events
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
    });

    socket.on('send_message', async (data) => {
      try {
        const { receiver_id, content, message_type, file_url, conversation_id } = data;

        let finalConversationId = conversation_id;
        if (!finalConversationId && receiver_id) {
          const userIds = [socket.userId, receiver_id].sort();
          finalConversationId = `${userIds[0]}-${userIds[1]}`;
        }

        const message = await db.Message.create({
          company_id: socket.companyId,
          sender_id: socket.userId,
          receiver_id,
          conversation_id: finalConversationId,
          message_type: message_type || 'text',
          content,
          file_url,
          is_read: false
        });

        const messageWithSender = await db.Message.findByPk(message.id, {
          include: [
            {
              model: db.User,
              as: 'sender',
              attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
            }
          ]
        });

        // Emit to receiver
        io.to(`user_${receiver_id}`).emit('new_message', {
          message: messageWithSender
        });

        // Emit to conversation room
        io.to(`conversation_${finalConversationId}`).emit('new_message', {
          message: messageWithSender
        });
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Call events
    socket.on('join_call_room', (roomId) => {
      socket.join(`room_${roomId}`);
    });

    socket.on('leave_call_room', (roomId) => {
      socket.leave(`room_${roomId}`);
    });

    socket.on('call_signal', (data) => {
      const { roomId, signal, targetUserId } = data;
      socket.to(`room_${roomId}`).emit('call_signal', {
        signal,
        fromUserId: socket.userId
      });
    });

    // Meeting events
    socket.on('join_meeting', (meetingId) => {
      socket.join(`meeting_${meetingId}`);
    });

    socket.on('leave_meeting', (meetingId) => {
      socket.leave(`meeting_${meetingId}`);
    });

    socket.on('meeting_signal', (data) => {
      const { meetingId, signal } = data;
      socket.to(`meeting_${meetingId}`).emit('meeting_signal', {
        signal,
        fromUserId: socket.userId
      });
    });

    // Typing indicator
    socket.on('typing_start', (data) => {
      const { conversationId, receiverId } = data;
      socket.to(`user_${receiverId}`).emit('typing_start', {
        conversationId,
        userId: socket.userId
      });
    });

    socket.on('typing_stop', (data) => {
      const { conversationId, receiverId } = data;
      socket.to(`user_${receiverId}`).emit('typing_stop', {
        conversationId,
        userId: socket.userId
      });
    });

    // Online status
    socket.on('user_online', () => {
      io.to(`company_${socket.companyId}`).emit('user_status', {
        userId: socket.userId,
        status: 'online'
      });
    });

    socket.on('user_offline', () => {
      io.to(`company_${socket.companyId}`).emit('user_status', {
        userId: socket.userId,
        status: 'offline'
      });
    });
  });

  return io;
};

