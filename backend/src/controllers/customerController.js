const User = require('../models/User');

// @GET /api/customer/profile
const getCustomerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ customer: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/customer/profile
const updateCustomerProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, req.body, { new: true }).select('-password');
    res.status(200).json({ message: 'Profile updated', customer: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/customer/upload-avatar
const uploadAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    user.profileImage = `/uploads/${req.file.filename}`;
    await user.save();

    const updatedUser = await User.findById(req.user.id).select('-password');
    res.status(200).json({ message: 'Avatar updated', customer: updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/customer/addresses
const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ addresses: user.addresses || [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/customer/addresses
const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const newAddress = req.body;

    // If this is the first address, make it default
    if (!user.addresses || user.addresses.length === 0) {
      newAddress.isDefault = true;
    } else if (newAddress.isDefault) {
      // If user marks this as default, unmark others
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json({ message: 'Address added', addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/customer/addresses/:id
const editAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { id } = req.params;
    const { label, fullAddress, city, state, pincode, phone, isDefault } = req.body;

    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === id);
    if (addressIndex === -1) return res.status(404).json({ message: 'Address not found' });

    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses[addressIndex] = {
      ...user.addresses[addressIndex],
      label, fullAddress, city, state, pincode, phone, isDefault
    };

    await user.save();
    res.status(200).json({ message: 'Address updated', addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/customer/addresses/:id
const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { id } = req.params;

    user.addresses = user.addresses.filter(addr => addr._id.toString() !== id);
    await user.save();
    res.status(200).json({ message: 'Address deleted', addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/customer/addresses/:id/set-default
const setDefaultAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { id } = req.params;

    user.addresses.forEach(addr => {
      addr.isDefault = addr._id.toString() === id;
    });

    await user.save();
    res.status(200).json({ message: 'Default address set', addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/customer/wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.status(200).json({ wishlist: user.wishlist || [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/customer/wishlist/toggle
const toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { productId } = req.body;
    
    const index = user.wishlist.indexOf(productId);
    if (index === -1) {
      user.wishlist.push(productId);
    } else {
      user.wishlist.splice(index, 1);
    }

    await user.save();
    res.status(200).json({ message: 'Wishlist updated', wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCustomerProfile,
  updateCustomerProfile,
  uploadAvatar,
  getAddresses,
  addAddress,
  editAddress,
  deleteAddress,
  setDefaultAddress,
  getWishlist,
  toggleWishlist
};
