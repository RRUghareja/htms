import React from 'react';
import { Grid, Paper, Typography, Box, CircularProgress } from '@mui/material';
import { useQuery } from 'react-query';
import api from '../../services/api';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventIcon from '@mui/icons-material/Event';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import PersonIcon from '@mui/icons-material/Person';

const Dashboard: React.FC = () => {
  const { data: stats, isLoading } = useQuery('employeeDashboard', async () => {
    const [attendanceRes, leavesRes, payrollRes] = await Promise.all([
      api.get('/attendance/my-attendance?limit=30').catch(() => ({ data: { data: { attendances: [] } } })),
      api.get('/leaves/my-leaves').catch(() => ({ data: { data: { leaves: [] } } })),
      api.get('/payroll/my-payrolls').catch(() => ({ data: { data: { payrolls: [] } } })),
    ]);

    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendanceRes.data.data.attendances?.find(
      (a: any) => a.date === today
    );

    return {
      todayAttendance: todayAttendance ? 'Present' : 'Not Checked In',
      totalLeaves: leavesRes.data.data.leaves?.length || 0,
      pendingLeaves: leavesRes.data.data.leaves?.filter((l: any) => l.status === 'pending').length || 0,
      payrollRecords: payrollRes.data.data.payrolls?.length || 0,
    };
  });

  const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ 
    title, 
    value, 
    icon,
    color 
  }) => (
    <Paper 
      sx={{ 
        p: 3, 
        textAlign: 'center',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}30`
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2, color }}>
        {icon}
      </Box>
      <Typography variant="h5" component="div" gutterBottom sx={{ fontWeight: 'bold', color }}>
        {isLoading ? <CircularProgress size={24} /> : value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>
    </Paper>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        My Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Today's Status" 
            value={stats?.todayAttendance || 'Loading...'}
            icon={<AccessTimeIcon sx={{ fontSize: 40 }} />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Leaves" 
            value={stats?.totalLeaves || 0}
            icon={<EventIcon sx={{ fontSize: 40 }} />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Pending Leaves" 
            value={stats?.pendingLeaves || 0}
            icon={<EventIcon sx={{ fontSize: 40 }} />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Payroll Records" 
            value={stats?.payrollRecords || 0}
            icon={<AccountBalanceIcon sx={{ fontSize: 40 }} />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
