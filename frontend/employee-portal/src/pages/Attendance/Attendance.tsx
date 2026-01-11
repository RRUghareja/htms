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
  CircularProgress,
  Grid,
  Alert,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../../services/api';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const Attendance: React.FC = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery('myAttendance', async () => {
    const response = await api.get('/attendance/my-attendance?limit=30');
    return response.data.data;
  });

  const checkInMutation = useMutation(
    () => api.post('/attendance/check-in'),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('myAttendance');
      },
    }
  );

  const checkOutMutation = useMutation(
    () => api.post('/attendance/check-out'),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('myAttendance');
      },
    }
  );

  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = data?.attendances?.find((a: any) => a.date === today);

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        My Attendance
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <AccessTimeIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Check In
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => checkInMutation.mutate()}
              disabled={checkInMutation.isLoading || !!todayAttendance?.check_in}
              startIcon={<CheckCircleIcon />}
              sx={{ mt: 2 }}
            >
              {checkInMutation.isLoading ? (
                <CircularProgress size={24} />
              ) : todayAttendance?.check_in ? (
                `Checked In: ${new Date(todayAttendance.check_in).toLocaleTimeString()}`
              ) : (
                'Check In'
              )}
            </Button>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <AccessTimeIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Check Out
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              onClick={() => checkOutMutation.mutate()}
              disabled={checkOutMutation.isLoading || !todayAttendance?.check_in || !!todayAttendance?.check_out}
              startIcon={<CheckCircleIcon />}
              sx={{ mt: 2 }}
            >
              {checkOutMutation.isLoading ? (
                <CircularProgress size={24} />
              ) : todayAttendance?.check_out ? (
                `Checked Out: ${new Date(todayAttendance.check_out).toLocaleTimeString()}`
              ) : (
                'Check Out'
              )}
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Check In</TableCell>
                <TableCell>Check Out</TableCell>
                <TableCell>Hours</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.attendances?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary">No attendance records found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data?.attendances?.map((attendance: any) => {
                  const checkIn = attendance.check_in ? new Date(attendance.check_in) : null;
                  const checkOut = attendance.check_out ? new Date(attendance.check_out) : null;
                  const hours = checkIn && checkOut
                    ? ((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60)).toFixed(2)
                    : '-';

                  return (
                    <TableRow key={attendance.id}>
                      <TableCell>{attendance.date}</TableCell>
                      <TableCell>
                        {checkIn ? checkIn.toLocaleTimeString() : '-'}
                      </TableCell>
                      <TableCell>
                        {checkOut ? checkOut.toLocaleTimeString() : '-'}
                      </TableCell>
                      <TableCell>{hours}</TableCell>
                      <TableCell>
                        <Chip
                          label={attendance.status || 'pending'}
                          color={
                            attendance.status === 'present'
                              ? 'success'
                              : attendance.status === 'absent'
                              ? 'error'
                              : 'default'
                          }
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default Attendance;
