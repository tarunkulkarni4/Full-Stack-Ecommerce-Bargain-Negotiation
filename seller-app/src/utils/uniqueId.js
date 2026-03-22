/**
 * Utility to manage the unique Login ID generated for the seller.
 */

export const uniqueIdUtil = {
  // Save the ID to session storage or local storage if needed to show it again
  saveId: (id) => {
    sessionStorage.setItem('lastGeneratedSellerId', id);
  },

  // Retrieve the most recently generated ID
  getId: () => {
    return sessionStorage.getItem('lastGeneratedSellerId');
  },

  // Clear the ID from storage
  clearId: () => {
    sessionStorage.removeItem('lastGeneratedSellerId');
  }
};
