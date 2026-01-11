import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Avatar,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../../services/api';
import SendIcon from '@mui/icons-material/Send';
import { useAuth } from '../../contexts/AuthContext';
import io, { Socket } from 'socket.io-client';

const Chat: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: usersData } = useQuery('chatUsers', async () => {
    const response = await api.get('/users');
    return response.data.data.users.filter((u: any) => u.id !== user?.id);
  });

  const { data: messagesData } = useQuery(
    ['messages', selectedUser],
    async () => {
      if (!selectedUser) return { messages: [] };
      const response = await api.get(`/chat/messages?userId=${selectedUser}`);
      return response.data.data;
    },
    { enabled: !!selectedUser }
  );

  const sendMutation = useMutation(
    (data: { receiver_id: string; content: string }) => api.post('/chat/messages', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['messages', selectedUser]);
        setMessage('');
      },
    }
  );

  useEffect(() => {
    const wsUrl = process.env.REACT_APP_WS_URL || 'http://localhost:5000';
    const newSocket = io(wsUrl, {
      auth: { token: localStorage.getItem('accessToken') },
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
    });

    newSocket.on('message', (data) => {
      if (data.sender_id === selectedUser || data.receiver_id === selectedUser) {
        queryClient.invalidateQueries(['messages', selectedUser]);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [selectedUser, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesData]);

  const handleSend = () => {
    if (!message.trim() || !selectedUser) return;
    sendMutation.mutate({
      receiver_id: selectedUser,
      content: message,
    });
    if (socket) {
      socket.emit('sendMessage', {
        receiver_id: selectedUser,
        content: message,
      });
    }
  };

  const users = usersData || [];
  const messages = messagesData?.messages || [];

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 200px)' }}>
      <Paper sx={{ width: 300, mr: 2, p: 2, overflow: 'auto' }}>
        <Typography variant="h6" gutterBottom>
          Contacts
        </Typography>
        <List>
          {users.map((u: any) => (
            <ListItem
              key={u.id}
              button
              selected={selectedUser === u.id}
              onClick={() => setSelectedUser(u.id)}
            >
              <Avatar sx={{ mr: 2 }}>
                {u.first_name?.[0]}{u.last_name?.[0]}
              </Avatar>
              <ListItemText
                primary={`${u.first_name} ${u.last_name}`}
                secondary={u.email}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      <Paper sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedUser ? (
          <>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h6">
                {users.find((u: any) => u.id === selectedUser)?.first_name}{' '}
                {users.find((u: any) => u.id === selectedUser)?.last_name}
              </Typography>
            </Box>
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
              {messages.map((msg: any) => (
                <Box
                  key={msg.id}
                  sx={{
                    display: 'flex',
                    justifyContent: msg.sender_id === user?.id ? 'flex-end' : 'flex-start',
                    mb: 2,
                  }}
                >
                  <Paper
                    sx={{
                      p: 1.5,
                      maxWidth: '70%',
                      bgcolor: msg.sender_id === user?.id ? 'primary.main' : 'grey.200',
                      color: msg.sender_id === user?.id ? 'white' : 'text.primary',
                    }}
                  >
                    <Typography variant="body1">{msg.content}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </Typography>
                  </Paper>
                </Box>
              ))}
              <div ref={messagesEndRef} />
            </Box>
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
              <TextField
                fullWidth
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Button
                        variant="contained"
                        onClick={handleSend}
                        disabled={!message.trim() || sendMutation.isLoading}
                        startIcon={sendMutation.isLoading ? <CircularProgress size={20} /> : <SendIcon />}
                      >
                        Send
                      </Button>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </>
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Typography color="text.secondary">Select a contact to start chatting</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default Chat;
