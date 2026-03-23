let data;

module.exports = {

  newConnection: () => {
    io.emit('Welcome', 'Connection Successfull');
  },
  newAllConnection: () => {
    io.emit('Welcome', 'Connection Successfull socket');
  },
  
  newCustomerDetails: async (name) => {
    data = {name};
    io.emit('dashboard_count', data);
  },
  newOrderDetails: async (name) => {
    data = {name};
    io.emit('dashboard_count', data);
  },
  newSubscriptionDetails: async (name) => {
    data = {name};
    io.emit('dashboard_count', data);
  },
  newComplaintDetails: async (name) => {
    data = {name};
    io.emit('dashboard_count', data);
  },

  // 
  
};

// module.exports = SocketConnection;