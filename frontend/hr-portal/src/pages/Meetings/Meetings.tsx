import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../../services/api';
import AddIcon from '@mui/icons-material/Add';
import VideoCallIcon from '@mui/icons-material/VideoCall';
// DateTime picker imports - using TextField for now

const Meetings: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_at: null as Date | null,
    duration: 60,
    type: 'video',
  });

  const { data, isLoading, error } = useQuery('meetings', async () => {
    const response = await api.get('/meetings');
    return response.data.data;
  });

  const createMutation = useMutation(
    (data: any) => api.post('/meetings', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('meetings');
        setOpen(false);
        setFormData({
          title: '',
          description: '',
          scheduled_at: null,
          duration: 60,
          type: 'video',
        });
      },
    }
  );

  const handleSubmit = () => {
    if (!formData.title || !formData.scheduled_at) return;
    createMutation.mutate({
      ...formData,
      scheduled_at: formData.scheduled_at.toISOString(),
    });
  };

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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <VideoCallIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Meetings
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          Schedule Meeting
        </Button>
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

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Schedule Meeting</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              fullWidth
            />
            <TextField
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
            />
            <TextField
              label="Scheduled Date"
              type="date"
              value={formData.scheduled_at ? formData.scheduled_at.toISOString().split('T')[0] : ''}
              onChange={(e) => {
                const date = e.target.value ? new Date(e.target.value) : null;
                if (date) {
                  date.setHours(9, 0, 0, 0); // Set default time to 9 AM
                }
                setFormData({ ...formData, scheduled_at: date });
              }}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
            />
            <TextField
              label="Scheduled Time"
              type="time"
              value={formData.scheduled_at ? formData.scheduled_at.toTimeString().slice(0, 5) : '09:00'}
              onChange={(e) => {
                if (formData.scheduled_at) {
                  const [hours, minutes] = e.target.value.split(':');
                  const newDate = new Date(formData.scheduled_at);
                  newDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                  setFormData({ ...formData, scheduled_at: newDate });
                }
              }}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="Duration (minutes)"
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
              fullWidth
            />
            <TextField
              select
              label="Type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
            >
              <MenuItem value="video">Video</MenuItem>
              <MenuItem value="audio">Audio</MenuItem>
              <MenuItem value="in-person">In Person</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createMutation.isLoading}
          >
            Schedule
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Meetings;
