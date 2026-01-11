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
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

const Payroll: React.FC = () => {
  const { data, isLoading, error } = useQuery('payroll', async () => {
    const response = await api.get('/payroll');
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
    return <Alert severity="error">Failed to load payroll records</Alert>;
  }

  const payrolls = data?.payrolls || [];

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <AccountBalanceIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Payroll Management
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Employee</TableCell>
              <TableCell>Employee ID</TableCell>
              <TableCell>Month</TableCell>
              <TableCell>Year</TableCell>
              <TableCell>Basic Salary</TableCell>
              <TableCell>Allowances</TableCell>
              <TableCell>Deductions</TableCell>
              <TableCell>Net Salary</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {payrolls.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Typography color="text.secondary">No payroll records found</Typography>
                </TableCell>
              </TableRow>
            ) : (
              payrolls.map((payroll: any) => (
                <TableRow key={payroll.id}>
                  <TableCell>
                    {payroll.user
                      ? `${payroll.user.first_name} ${payroll.user.last_name}`
                      : '-'}
                  </TableCell>
                  <TableCell>{payroll.user?.employee_id || '-'}</TableCell>
                  <TableCell>{payroll.month}</TableCell>
                  <TableCell>{payroll.year}</TableCell>
                  <TableCell>${payroll.basic_salary?.toFixed(2) || '0.00'}</TableCell>
                  <TableCell>${payroll.allowances?.toFixed(2) || '0.00'}</TableCell>
                  <TableCell>${payroll.deductions?.toFixed(2) || '0.00'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      ${payroll.net_salary?.toFixed(2) || '0.00'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={payroll.status || 'pending'}
                      color={
                        payroll.status === 'paid'
                          ? 'success'
                          : payroll.status === 'pending'
                          ? 'warning'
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

export default Payroll;
