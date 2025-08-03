// Centralized status handling utilities for consistent UI across all components

export const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'lead':
      return 'bg-blue-100 text-blue-800';
    case 'proposal':
      return 'bg-yellow-100 text-yellow-800';
    case 'budgeting':
      return 'bg-purple-100 text-purple-800';
    case 'bid_for_award':
      return 'bg-blue-100 text-blue-800';
    case 'bid_awaiting_response':
      return 'bg-yellow-100 text-yellow-800';
    case 'lost_bid':
      return 'bg-red-100 text-red-800';
    case 'awarded':
      return 'bg-green-100 text-green-800';
    case 'complete':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getStatusLabel = (status: string) => {
  switch (status.toLowerCase()) {
    case 'lead':
      return 'Lead';
    case 'proposal':
      return 'Proposal';
    case 'budgeting':
      return 'Budgeting';
    case 'bid_for_award':
      return 'Bid for Award';
    case 'bid_awaiting_response':
      return 'Bid Awaiting Response';
    case 'lost_bid':
      return 'Lost Bid';
    case 'awarded':
      return 'Awarded';
    case 'complete':
      return 'Complete';
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

export const getAllStatuses = () => [
  'lead',
  'proposal',
  'budgeting',
  'bid_for_award',
  'bid_awaiting_response',
  'lost_bid',
  'awarded',
  'complete'
];