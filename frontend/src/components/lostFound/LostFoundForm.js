import React from 'react';
import { MdClear } from 'react-icons/md';
import { initializeHideScrollbarStyle } from '../../utils/lostFound/lostFoundHelpers';

const hideScrollbarStyle = {
  scrollbarWidth: 'none',
  msOverflowStyle: 'none',
};

const LostFoundForm = ({
  formData,
  setFormData,
  showAddForm,
  setShowAddForm,
  loading,
  handleImageUpload,
  handleSubmit
}) => {
  React.useEffect(() => {
    initializeHideScrollbarStyle();
  }, []);

  if (!showAddForm) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto hide-scrollbar" 
        style={hideScrollbarStyle}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-yellow-900">Add Lost/Found Pet</h2>
          <button
            onClick={() => setShowAddForm(false)}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            <MdClear />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Type</label>
              <select 
                name="type" 
                value={formData.type} 
                onChange={(e) => setFormData({...formData, type: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                required
              >
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Pet Name</label>
              <input 
                name="petName" 
                value={formData.petName} 
                onChange={(e) => setFormData({...formData, petName: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Pet Type</label>
              <select 
                name="petType" 
                value={formData.petType} 
                onChange={(e) => setFormData({...formData, petType: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                required
              >
                <option value="">Select</option>
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Bird">Bird</option>
                <option value="Fish">Fish</option>
                <option value="Hamster">Hamster</option>
                <option value="Reptile">Reptile</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Breed</label>
              <input 
                name="breed" 
                value={formData.breed} 
                onChange={(e) => setFormData({...formData, breed: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Last Seen Location</label>
              <input 
                name="lastSeenLocation" 
                value={formData.lastSeenLocation} 
                onChange={(e) => setFormData({...formData, lastSeenLocation: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Last Seen Date</label>
              <input 
                type="date" 
                name="lastSeenDate" 
                value={formData.lastSeenDate} 
                onChange={(e) => setFormData({...formData, lastSeenDate: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Adoptable or For Sale?</label>
              <select 
                name="adoptableOrForSale" 
                value={formData.adoptableOrForSale} 
                onChange={(e) => setFormData({...formData, adoptableOrForSale: e.target.value})} 
                className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="none">No</option>
                <option value="adoption">Available for Adoption</option>
                <option value="sale">Can be Purchased</option>
              </select>
            </div>
          </div>
          
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  placeholder="Enter your address"
                  value={formData.sellerAddress}
                  onChange={(e) => setFormData({...formData, sellerAddress: e.target.value})}
                  className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={formData.sellerPhone}
                  onChange={(e) => setFormData({...formData, sellerPhone: e.target.value})}
                  className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={formData.sellerEmail}
                  onChange={(e) => setFormData({...formData, sellerEmail: e.target.value})}
                  className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                />
              </div>
            </div>
          </div>
          
          <div>
            <label className="block font-bold mb-1 text-gray-700">Note</label>
            <textarea 
              name="note" 
              value={formData.note} 
              onChange={(e) => setFormData({...formData, note: e.target.value})} 
              className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
              rows="3"
              placeholder="Additional information about the lost/found pet..."
            />
          </div>
          <div>
            <label className="block font-bold mb-1 text-gray-700">Images</label>
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              onChange={handleImageUpload} 
              className="w-full p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500" 
            />
            {formData.images.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {formData.images.map((img, idx) => (
                  <img key={idx} src={img} alt={`Upload ${idx + 1}`} className="w-20 h-20 object-cover rounded border" />
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-4">
            <button 
              type="submit" 
              className="px-6 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition font-semibold"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Entry'}
            </button>
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)} 
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LostFoundForm;


