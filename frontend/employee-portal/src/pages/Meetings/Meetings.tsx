import React from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useQuery } from 'react-query';
import api from '../../services/api';
import VideoCallIcon from '@mui/icons-material/VideoCall';

const Meetings: React.FC = () => {
  const { data, isLoading, error } = useQuery('myMeetings', async () => {
    const response = await api.get('/meetings/my-meetings');
    return response.data.data;
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load meetings</Alert>;
  }

  const meetings = data?.meetings || [];

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <VideoCallIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          My Meetings
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Scheduled At</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {meetings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="text.secondary">No meetings scheduled</Typography>
                </TableCell>
              </TableRow>
            ) : (
              meetings.map((meeting: any) => (
                <TableRow key={meeting.id}>
                  <TableCell>{meeting.title}</TableCell>
                  <TableCell>{meeting.description || '-'}</TableCell>
                  <TableCell>
                    {new Date(meeting.scheduled_at).toLocaleString()}
                  </TableCell>
                  <TableCell>{meeting.duration} minutes</TableCell>
                  <TableCell>
                    <Chip label={meeting.type} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={meeting.status || 'scheduled'}
                      color={
                        meeting.status === 'completed'
                          ? 'success'
                          : meeting.status === 'cancelled'
                          ? 'error'
                          : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Meetings;
