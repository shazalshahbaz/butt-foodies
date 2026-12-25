import axiosClient from '../api/axiosClient';

export const fetchDashboardAnalytics = async ({ range = '30d', startDate, endDate } = {}) => {
  const params = { range };
  if (range === 'custom' && startDate && endDate) {
    params.startDate = startDate;
    params.endDate = endDate;
  }
  const res = await axiosClient.get('/analytics/dashboard', { params });
  return res?.summary ? res : res?.data;
};

export const downloadAnalyticsCsv = async ({ range = '30d', startDate, endDate } = {}) => {
  const params = { range };
  if (range === 'custom' && startDate && endDate) {
    params.startDate = startDate;
    params.endDate = endDate;
  }
  const res = await axiosClient.get('/analytics/export', {
    params,
    responseType: 'blob',
  });

  const blobData = res instanceof Blob ? res : res?.data;
  const url = window.URL.createObjectURL(new Blob([blobData], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  const label = range === 'custom' && startDate && endDate ? `${startDate}-to-${endDate}` : range;
  link.href = url;
  link.setAttribute('download', `butt-foodies-report-${label}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};