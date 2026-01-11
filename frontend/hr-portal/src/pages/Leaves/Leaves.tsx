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
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../../services/api';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
// Date picker imports - using TextField for now

const Leaves: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    start_date: null as Date | null,
    end_date: null as Date | null,
    type: 'sick',
    reason: '',
  });

  const { data, isLoading } = useQuery('leaves', async () => {
    const response = await api.get('/leaves');
    return response.data.data;
  });

  const createMutation = useMutation(
    (data: any) => api.post('/leaves', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('leaves');
        setOpen(false);
        setFormData({ start_date: null, end_date: null, type: 'sick', reason: '' });
      },
    }
  );

  const approveMutation = useMutation(
    ({ id, status }: { id: string; status: string }) =>
      api.put(`/leaves/${id}`, { status }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('leaves');
      },
    }
  );

  const handleApprove = (id: string) => {
    approveMutation.mutate({ id, status: 'approved' });
  };

  const handleReject = (id: string) => {
    approveMutation.mutate({ id, status: 'rejected' });
  };

  const handleSubmit = () => {
    if (!formData.start_date || !formData.end_date || !formData.reason) {
      return;
    }
    createMutation.mutate({
      start_date: formData.start_date.toISOString().split('T')[0],
      end_date: formData.end_date.toISOString().split('T')[0],
      type: formData.type,
      reason: formData.reason,
    });
  };

  const leaves = data?.leaves || [];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Leave Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          Request Leave
        </Button>
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Employee</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Days</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaves.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography color="text.secondary">No leave requests found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                leaves.map((leave: any) => {
                  const start = new Date(leave.start_date);
                  const end = new Date(leave.end_date);
                  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

                  return (
                    <TableRow key={leave.id}>
                      <TableCell>
                        {leave.user
                          ? `${leave.user.first_name} ${leave.user.last_name}`
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip label={leave.type} size="small" />
                      </TableCell>
                      <TableCell>{leave.start_date}</TableCell>
                      <TableCell>{leave.end_date}</TableCell>
                      <TableCell>{days}</TableCell>
                      <TableCell>{leave.reason}</TableCell>
                      <TableCell>
                        <Chip
                          label={leave.status}
                          color={
                            leave.status === 'approved'
                              ? 'success'
                              : leave.status === 'rejected'
                              ? 'error'
                              : 'warning'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {leave.status === 'pending' && (
                          <>
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApprove(leave.id)}
                            >
                              <CheckCircleIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleReject(leave.id)}
                            >
                              <CancelIcon />
                            </IconButton>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Request Leave</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Start Date"
              type="date"
              value={formData.start_date ? formData.start_date.toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value ? new Date(e.target.value) : null })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="End Date"
              type="date"
              value={formData.end_date ? formData.end_date.toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value ? new Date(e.target.value) : null })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              select
              label="Leave Type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
            >
              <MenuItem value="sick">Sick Leave</MenuItem>
              <MenuItem value="casual">Casual Leave</MenuItem>
              <MenuItem value="annual">Annual Leave</MenuItem>
              <MenuItem value="emergency">Emergency</MenuItem>
            </TextField>
            <TextField
              label="Reason"
              multiline
              rows={4}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              fullWidth
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createMutation.isLoading}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Leaves;
