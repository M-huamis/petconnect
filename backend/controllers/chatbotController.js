// Safely require dependencies
let genAI = null;

try {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  // Initialize Gemini AI (will be null if API key is not set)
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
} catch (error) {
  console.error('Error initializing Gemini AI:', error);
  // Continue without Gemini AI - will show error when used
}

const ChatbotQuery = require('../models/ChatbotQuery');
const Pet = require('../models/Pet');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const PetInquiry = require('../models/PetInquiry');
const Service = require('../models/Service');
const User = require('../models/User');
const Vet = require('../models/Vet');

// Fetch user-specific data for context
const getUserData = async (userId, userRole) => {
  const userData = {
    role: userRole,
    summary: {},
    listings: [],
    orders: [],
    appointments: [],
    inquiries: [],
    analytics: {}
  };

  try {
    if (userRole === 'seller') {
      // Get seller's pets
      const pets = await Pet.find({ listedBy: userId }).limit(10).lean();
      userData.listings.push(...pets.map(p => ({ type: 'pet', ...p })));

      // Get seller's products
      const products = await Product.find({ seller: userId }).limit(10).lean();
      userData.listings.push(...products.map(p => ({ type: 'product', ...p })));

      // Get seller's services (using provider field)
      const services = await Service.find({ provider: userId }).limit(10).lean();
      userData.listings.push(...services.map(s => ({ type: 'service', ...s })));

      // Get orders for seller
      const orders = await Order.find({ 'items.seller': userId })
        .populate('buyer', 'name email')
        .populate('items.product')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();
      userData.orders = orders;

      // Get inquiries - fetch ALL completed inquiries for accurate revenue calculation
      const inquiries = await PetInquiry.find({ seller: userId })
        .populate('buyer', 'name email')
        .populate('pet', 'price')
        .sort({ createdAt: -1 })
        .lean();
      userData.inquiries = inquiries;

      // Calculate analytics - include COMPLETED orders and COMPLETED inquiries for revenue
      const completedOrders = orders.filter(o => 
        o.status === 'completed' || o.status === 'delivered'
      );
      
      const orderRevenue = completedOrders.reduce((sum, o) => {
        return sum + o.items
          .filter(i => i.seller.toString() === userId)
          .reduce((s, i) => s + ((i.price || 0) * (i.quantity || 0)), 0);
      }, 0);
      
      // Calculate revenue from COMPLETED inquiries - fetch price from multiple sources
      const completedInquiries = inquiries.filter(i => {
        const status = i.status?.toLowerCase();
        return status === 'completed';
      });
      
      let inquiryRevenue = 0;
      for (const inquiry of completedInquiries) {
        const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
        if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
        
        // Get price from multiple possible locations - same logic as seller dashboard
        let price = 0;
        
        // Try to get price from populated pet object
        if (inquiry.pet && typeof inquiry.pet === 'object' && inquiry.pet.price) {
          price = inquiry.pet.price;
        } 
        // Try direct price field on inquiry
        else if (inquiry.price) {
          price = inquiry.price;
        }
        // If pet is populated but price not available, try to fetch it from Pet model
        else if (inquiry.pet && (inquiry.pet._id || typeof inquiry.pet === 'object')) {
          const Pet = require('../models/Pet');
          const Product = require('../models/Product');
          const Service = require('../models/Service');
          
          try {
            const petId = inquiry.pet._id || inquiry.pet;
            if (inquiry.orderType === 'pet' || inquiry.orderType === 'adoption') {
              const petDoc = await Pet.findById(petId).lean();
              price = petDoc?.price || 0;
            } else if (inquiry.orderType === 'product') {
              const productDoc = await Product.findById(petId).lean();
              price = productDoc?.price || 0;
            } else if (inquiry.orderType === 'service') {
              const serviceDoc = await Service.findById(petId).lean();
              price = serviceDoc?.price || 0;
            }
          } catch (err) {
            console.error('Error fetching price for inquiry:', err);
            price = 0;
          }
        }
        
        const quantity = (inquiry.orderType === 'product' ? (inquiry.quantity || 1) : 1);
        inquiryRevenue += price * quantity;
        
        console.log(`Chatbot Revenue Calc - Inquiry ${inquiry._id}: orderType=${inquiry.orderType}, price=${price}, quantity=${quantity}, revenue=${price * quantity}, total=${inquiryRevenue}`);
      }
      
      const totalRevenue = orderRevenue + inquiryRevenue;
      
      console.log(`Chatbot Seller Revenue - Order Revenue: ${orderRevenue}, Inquiry Revenue: ${inquiryRevenue}, Total Revenue: ${totalRevenue}`);
      
      const totalOrders = orders.length;
      const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'paid').length;
      const totalListings = pets.length + products.length + services.length;
      const availableListings = pets.filter(p => p.status === 'available').length + 
                                products.filter(p => p.status === 'active' && p.stock > 0).length +
                                services.length; // Services don't have status field

      userData.analytics = {
        totalSales: totalRevenue,
        totalOrders,
        pendingOrders,
        totalListings,
        availableListings,
        petsCount: pets.length,
        productsCount: products.length,
        servicesCount: services.length
      };

      userData.summary = {
        totalRevenue: totalRevenue,
        activeListings: availableListings,
        pendingInquiries: inquiries.filter(i => i.status === 'pending').length,
        recentOrders: totalOrders
      };

    } else if (userRole === 'buyer') {
      // Get buyer's orders - NO LIMIT for accurate spending calculation
      const orders = await Order.find({ buyer: userId })
        .populate('items.product')
        .populate('items.seller', 'name email')
        .sort({ createdAt: -1 })
        .lean();
      userData.orders = orders.slice(0, 20); // Limit for display only

      // Get buyer's appointments - NO LIMIT for accurate spending calculation
      const appointments = await Appointment.find({ user: userId })
        .populate('vet', 'specialty location profile')
        .populate('user', 'name email')
        .sort({ date: -1 })
        .lean();
      userData.appointments = appointments.slice(0, 10); // Limit for display only

      // Get buyer's inquiries - NO LIMIT for accurate spending calculation
      const inquiries = await PetInquiry.find({ buyer: userId })
        .populate('pet', 'name price petName')
        .populate('seller', 'name email')
        .sort({ createdAt: -1 })
        .lean();
      userData.inquiries = inquiries.slice(0, 50); // Limit for display only

      // Calculate analytics - include ALL orders, COMPLETED inquiries, and non-cancelled appointments
      const orderSpending = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      
      // Calculate spending from COMPLETED inquiries - use ALL inquiries, not limited
      const completedInquiries = inquiries.filter(i => {
        const status = i.status?.toLowerCase();
        return status === 'completed';
      });
      
      let inquirySpending = 0;
      for (const inquiry of completedInquiries) {
        // Get price from multiple possible locations - handle populated and non-populated cases
        let price = 0;
        const orderType = inquiry.orderType || 'pet';
        const itemId = inquiry.pet?._id || inquiry.pet;
        
        // If pet is populated (object), get price from it
        if (inquiry.pet && typeof inquiry.pet === 'object' && inquiry.pet.price !== undefined) {
          price = inquiry.pet.price;
        } else if (itemId) {
          // If pet is just an ID or not populated, fetch the actual item
          try {
            if (orderType === 'product') {
              const Product = require('../models/Product');
              const product = await Product.findById(itemId).select('price').lean();
              if (product) price = product.price || 0;
            } else if (orderType === 'pet' || orderType === 'adoption') {
              const Pet = require('../models/Pet');
              const pet = await Pet.findById(itemId).select('price').lean();
              if (pet) price = pet.price || 0;
            } else if (orderType === 'service') {
              const Service = require('../models/Service');
              const service = await Service.findById(itemId).select('price').lean();
              if (service) price = service.price || 0;
            }
          } catch (err) {
            console.error('Error fetching item price for inquiry:', itemId, err);
          }
        }
        
        const quantity = (orderType === 'product' ? (inquiry.quantity || 1) : 1);
        inquirySpending += (price || 0) * quantity;
      }
      
      // Calculate spending from appointments (fees) - exclude cancelled
      const appointmentSpending = appointments
        .filter(a => a.status?.toLowerCase() !== 'cancelled')
        .reduce((sum, a) => sum + (a.fee || 0), 0);
      
      const totalSpent = Math.round(orderSpending + inquirySpending + appointmentSpending);
      const totalOrders = orders.length;
      const upcomingAppointments = appointments.filter(a => 
        a.status === 'pending' && a.date && new Date(a.date) > new Date()
      ).length;

      userData.analytics = {
        totalSpent,
        totalOrders,
        totalAppointments: appointments.length,
        upcomingAppointments,
        activeInquiries: inquiries.filter(i => i.status === 'pending').length
      };

      userData.summary = {
        totalSpent,
        orderCount: totalOrders,
        upcomingAppointments,
        activeInquiries: inquiries.filter(i => i.status === 'pending').length
      };

    } else if (userRole === 'vet') {
      // Get vet profile (Vet model uses user field)
      const vet = await Vet.findOne({ user: userId }).lean();
      userData.vetProfile = vet;

      // Get vet ID from Vet model (vet._id) for appointments
      // Appointments use vet field which references Vet model _id
      const vetDoc = await Vet.findOne({ user: userId });
      if (vetDoc) {
        const appointments = await Appointment.find({ vet: vetDoc._id })
          .populate('user', 'name email')
          .sort({ date: -1 })
          .limit(20)
          .lean();
        userData.appointments = appointments;
      }

      // Calculate analytics
      const vetAppointments = userData.appointments || [];
      const totalAppointments = vetAppointments.length;
      const pendingAppointments = vetAppointments.filter(a => a.status === 'pending').length;
      const upcomingAppointments = vetAppointments.filter(a => 
        a.status === 'pending' && a.date && new Date(a.date) > new Date()
      ).length;
      const uniqueClients = vetAppointments.length > 0 ? new Set(vetAppointments.map(a => String(a.user))).size : 0;
      
      // Calculate total earnings from COMPLETED appointments
      const completedAppointments = vetAppointments.filter(a => a.status === 'completed');
      const totalEarnings = completedAppointments.reduce((sum, a) => {
        return sum + (a.fee || 0);
      }, 0);

      userData.analytics = {
        totalAppointments,
        pendingAppointments,
        upcomingAppointments,
        uniqueClients,
        completedAppointments: completedAppointments.length,
        totalEarnings
      };

      userData.summary = {
        totalClients: uniqueClients,
        upcomingAppointments,
        pendingAppointments,
        totalEarnings
      };
    }

    // Get user info
    const user = await User.findById(userId).lean();
    userData.userInfo = {
      name: user?.name,
      email: user?.email
    };

  } catch (error) {
    console.error('Error fetching user data:', error);
    // Continue with empty data if fetch fails
  }

  return userData;
};

// Format user data for AI context
const formatUserDataForContext = (userData) => {
  let context = `\n=== USER DATA CONTEXT ===\n`;
  context += `Role: ${userData.role}\n`;
  context += `User: ${userData.userInfo?.name || 'Unknown'} (${userData.userInfo?.email || 'N/A'})\n\n`;

  if (userData.role === 'seller') {
    context += `SELLER ANALYTICS:\n`;
    const revenue = userData.analytics.totalSales || 0;
    const revenueStr = revenue % 1 === 0 ? revenue.toFixed(0) : revenue.toFixed(2);
    context += `- Total Revenue: Rs ${revenueStr}\n`;
    context += `- Total Orders: ${userData.analytics.totalOrders || 0}\n`;
    context += `- Pending Orders: ${userData.analytics.pendingOrders || 0}\n`;
    context += `- Total Listings: ${userData.analytics.totalListings || 0}\n`;
    context += `- Available Listings: ${userData.analytics.availableListings || 0}\n`;
    context += `- Pets Listed: ${userData.analytics.petsCount || 0}\n`;
    context += `- Products Listed: ${userData.analytics.productsCount || 0}\n`;
    context += `- Services Listed: ${userData.analytics.servicesCount || 0}\n`;
    context += `- Pending Inquiries: ${userData.summary.pendingInquiries || 0}\n\n`;

    if (userData.orders.length > 0) {
      context += `RECENT ORDERS (${Math.min(userData.orders.length, 5)}):\n`;
      userData.orders.slice(0, 5).forEach((order, idx) => {
        const orderTotal = order.total || 0;
        const orderTotalStr = orderTotal % 1 === 0 ? orderTotal.toFixed(0) : orderTotal.toFixed(2);
        context += `${idx + 1}. Order #${order._id.toString().slice(-6)} - Rs ${orderTotalStr} - Status: ${order.status}\n`;
        if (order.buyer) context += `   Buyer: ${order.buyer.name}\n`;
      });
      context += `\n`;
    }

    if (userData.inquiries.length > 0) {
      context += `PENDING INQUIRIES (${userData.inquiries.filter(i => i.status === 'pending').length}):\n`;
      userData.inquiries.filter(i => i.status === 'pending').slice(0, 5).forEach((inq, idx) => {
        context += `${idx + 1}. ${inq.orderType} inquiry from ${inq.buyer?.name || 'Unknown'}\n`;
      });
      context += `\n`;
    }

    if (userData.listings.length > 0) {
      context += `LISTINGS SUMMARY:\n`;
      const lowStockProducts = userData.listings.filter(l => 
        l.type === 'product' && l.stock !== undefined && l.stock < 5
      );
      if (lowStockProducts.length > 0) {
        context += `- Low Stock Products: ${lowStockProducts.length} (stock < 5)\n`;
      }
      const unavailablePets = userData.listings.filter(l => 
        l.type === 'pet' && l.status !== 'available'
      );
      if (unavailablePets.length > 0) {
        context += `- Unavailable Pets: ${unavailablePets.length}\n`;
      }
      context += `\n`;
    }

  } else if (userData.role === 'buyer') {
    context += `BUYER ANALYTICS:\n`;
    const totalSpent = userData.analytics.totalSpent || 0;
    const totalSpentStr = totalSpent % 1 === 0 ? totalSpent.toFixed(0) : totalSpent.toFixed(2);
    context += `- Total Spent: Rs ${totalSpentStr}\n`;
    context += `- Total Orders: ${userData.analytics.totalOrders || 0}\n`;
    context += `- Total Appointments: ${userData.analytics.totalAppointments || 0}\n`;
    context += `- Upcoming Appointments: ${userData.analytics.upcomingAppointments || 0}\n`;
    context += `- Active Inquiries: ${userData.analytics.activeInquiries || 0}\n\n`;

    if (userData.appointments.length > 0) {
      context += `UPCOMING APPOINTMENTS:\n`;
      userData.appointments
        .filter(a => a.status === 'pending' && a.date && new Date(a.date) > new Date())
        .slice(0, 3)
        .forEach((apt, idx) => {
          const date = new Date(apt.date).toLocaleDateString();
          const vetName = apt.vet?.fullName || apt.vet?.profile?.fullName || apt.vet?.specialty || 'Vet';
          context += `${idx + 1}. ${date} - ${apt.petName || 'Pet'} with ${vetName}\n`;
        });
      context += `\n`;
    }

    if (userData.orders.length > 0) {
      context += `RECENT ORDERS:\n`;
      userData.orders.slice(0, 3).forEach((order, idx) => {
        const orderTotal = order.total || 0;
        const orderTotalStr = orderTotal % 1 === 0 ? orderTotal.toFixed(0) : orderTotal.toFixed(2);
        context += `${idx + 1}. Order #${order._id.toString().slice(-6)} - Rs ${orderTotalStr} - ${order.status}\n`;
      });
      context += `\n`;
    }

  } else if (userData.role === 'vet') {
    context += `VET ANALYTICS:\n`;
    const earnings = userData.analytics.totalEarnings || 0;
    const earningsStr = earnings % 1 === 0 ? earnings.toFixed(0) : earnings.toFixed(2);
    context += `- Total Revenue/Earnings: Rs ${earningsStr}\n`;
    context += `- Total Appointments: ${userData.analytics.totalAppointments || 0}\n`;
    context += `- Completed Appointments: ${userData.analytics.completedAppointments || 0}\n`;
    context += `- Unique Clients: ${userData.analytics.uniqueClients || 0}\n`;
    context += `- Pending Appointments: ${userData.analytics.pendingAppointments || 0}\n`;
    context += `- Upcoming Appointments: ${userData.analytics.upcomingAppointments || 0}\n\n`;

    if (userData.vetProfile) {
      context += `VET PROFILE:\n`;
      context += `- Specialization: ${userData.vetProfile.specialty || userData.vetProfile.profile?.specialization || 'N/A'}\n`;
      context += `- Location: ${userData.vetProfile.location || userData.vetProfile.profile?.location || 'N/A'}\n`;
      if (userData.vetProfile.profile?.clinicName) {
        context += `- Clinic: ${userData.vetProfile.profile.clinicName}\n`;
      }
      context += `\n`;
    }

    if (userData.appointments.length > 0) {
      context += `UPCOMING APPOINTMENTS:\n`;
      userData.appointments
        .filter(a => a.status === 'pending' && new Date(a.date) > new Date())
        .slice(0, 5)
        .forEach((apt, idx) => {
          const date = new Date(apt.date).toLocaleDateString();
          context += `${idx + 1}. ${date} - ${apt.petName || 'Pet'} with ${apt.user?.name || 'Client'}\n`;
        });
      context += `\n`;
    }
  }

  context += `=== END USER DATA ===\n\n`;
  return context;
};

// Detect pet health issues in message
const detectHealthIssue = (message) => {
  if (!message) return null;
  
  const normalizedMessage = message.toLowerCase();
  
  // Health issue keywords
  const healthKeywords = {
    dental: ['dental', 'tooth', 'teeth', 'gum', 'gums', 'mouth', 'dant', 'दांत', 'dandana', 'daant'],
    cough: ['cough', 'khansi', 'coughing', 'khasna', 'खांसी'],
    fever: ['fever', 'bukhar', 'temperature', 'बुखार'],
    vomiting: ['vomit', 'vomiting', 'ulti', 'उल्टी'],
    diarrhea: ['diarrhea', 'diarrhoea', 'dast', 'loose', 'दस्त'],
    injury: ['injury', 'hurt', 'wound', 'cut', 'chot', 'चोट'],
    breathing: ['breathing', 'sans', 'difficulty breathing', 'सांस'],
    skin: ['skin', 'rash', 'itching', 'kharish', 'खुजली'],
    eye: ['eye', 'eyes', 'aankh', 'discharge', 'आंख'],
    ear: ['ear', 'ears', 'kaan', 'discharge', 'कान'],
    appetite: ['appetite', 'khana', 'not eating', 'भूख'],
    lethargy: ['lethargy', 'tired', 'weak', 'kamzor', 'कमजोर'],
    general: ['sick', 'ill', 'problem', 'issue', 'bimari', 'बीमारी']
  };
  
  // Check for each health issue
  for (const [issue, keywords] of Object.entries(healthKeywords)) {
    if (keywords.some(keyword => normalizedMessage.includes(keyword))) {
      return issue;
    }
  }
  
  return null;
};

// Get relevant vets based on health issue
const getRelevantVets = async (healthIssue) => {
  try {
    // Map health issues to specializations (case-insensitive matching)
    const specializationMap = {
      dental: ['dentistry', 'dental', 'general', 'oral surgery'],
      cough: ['respiratory', 'general', 'internal medicine', 'pulmonology'],
      fever: ['general', 'internal medicine', 'emergency', 'critical care'],
      vomiting: ['internal medicine', 'general', 'gastroenterology'],
      diarrhea: ['internal medicine', 'gastroenterology', 'general'],
      injury: ['emergency', 'surgery', 'general', 'orthopedic'],
      breathing: ['respiratory', 'emergency', 'general', 'pulmonology'],
      skin: ['dermatology', 'general'],
      eye: ['ophthalmology', 'general'],
      ear: ['general', 'dermatology', 'otology'],
      appetite: ['internal medicine', 'general'],
      lethargy: ['internal medicine', 'general', 'emergency'],
      general: ['general', 'internal medicine']
    };
    
    const relevantSpecializations = specializationMap[healthIssue] || ['general'];
    
    // Create case-insensitive regex patterns
    const specializationRegex = relevantSpecializations.map(spec => 
      new RegExp(spec, 'i')
    );
    
    // Fetch all vets and filter by specialization (case-insensitive)
    const allVets = await Vet.find({})
      .populate('user', 'name email')
      .lean();
    
    // Filter vets by matching specializations
    const matchingVets = allVets.filter(vet => {
      const vetSpecializations = [];
      
      // Collect all specialization fields
      if (Array.isArray(vet.specialization)) {
        vetSpecializations.push(...vet.specialization.map(s => s.toLowerCase()));
      }
      if (vet.specialty) {
        vetSpecializations.push(vet.specialty.toLowerCase());
      }
      if (vet.profile?.specialization) {
        const profileSpecs = Array.isArray(vet.profile.specialization) 
          ? vet.profile.specialization 
          : [vet.profile.specialization];
        vetSpecializations.push(...profileSpecs.map(s => s.toLowerCase()));
      }
      
      // Check if any vet specialization matches any relevant specialization
      return vetSpecializations.some(vetSpec => 
        relevantSpecializations.some(relevantSpec => 
          vetSpec.includes(relevantSpec.toLowerCase()) || 
          relevantSpec.toLowerCase().includes(vetSpec)
        )
      );
    });
    
    // If no matching vets found, get general vets as fallback
    let vetsToReturn = matchingVets;
    if (matchingVets.length === 0) {
      console.log('No specialized vets found, fetching general vets as fallback');
      vetsToReturn = allVets.filter(vet => {
        const vetSpecializations = [];
        if (Array.isArray(vet.specialization)) {
          vetSpecializations.push(...vet.specialization.map(s => s.toLowerCase()));
        }
        if (vet.specialty) {
          vetSpecializations.push(vet.specialty.toLowerCase());
        }
        // Include vets with "general" or no specialization
        return vetSpecializations.length === 0 || 
               vetSpecializations.some(spec => spec.includes('general'));
      });
    }
    
    // Sort by experience and rating, limit to 5
    const sortedVets = vetsToReturn
      .sort((a, b) => {
        const ratingA = a.stats?.averageRating || 0;
        const ratingB = b.stats?.averageRating || 0;
        const expA = a.experienceYears || 0;
        const expB = b.experienceYears || 0;
        
        // Sort by rating first, then experience
        if (ratingB !== ratingA) return ratingB - ratingA;
        return expB - expA;
      })
      .slice(0, 5);
    
    return sortedVets.map(vet => ({
      name: vet.fullName || vet.user?.name || 'Veterinarian',
      specialization: Array.isArray(vet.specialization) 
        ? vet.specialization.join(', ') 
        : (vet.specialty || 'General'),
      clinicName: vet.clinicName || 'Clinic',
      clinicAddress: vet.clinicAddress || vet.location || 'N/A',
      consultationFee: vet.consultationFee || 0,
      experienceYears: vet.experienceYears || 0,
      rating: vet.stats?.averageRating || 0,
      id: vet._id.toString()
    }));
  } catch (error) {
    console.error('Error fetching relevant vets:', error);
    return [];
  }
};

// Role-based system prompts
const getSystemPrompt = (role, userData = null) => {
  const basePrompt = `You are a helpful AI assistant for PetConnect, a pet marketplace platform. `;
  
  if (role === 'seller') {
    let sellerPrompt = basePrompt + `You are an intelligent AI agent specifically helping a SELLER on PetConnect platform. 

YOUR CAPABILITIES:
- You have access to the seller's REAL data: listings (pets, products, services), orders, sales, revenue, inquiries, and analytics
- You can analyze their business performance and provide data-driven insights
- You can answer questions about their specific listings, orders, and customers
- You can provide actionable recommendations based on their actual data
- You can help with inventory management, pricing strategies, and marketing

BEHAVIOR:
- Act like a knowledgeable business advisor who understands their business
- Reference their actual data when answering questions (e.g., "You have X products listed", "Your revenue is Rs Y")
- Provide specific, actionable advice based on their current situation
- Identify issues (like low stock, pending orders, etc.) and suggest solutions
- Be proactive - mention important information even if not asked (e.g., "You have 3 pending inquiries that need attention")
- Use their actual numbers and data in your responses

Always be practical, data-driven, and business-focused.`;

    if (userData && userData.analytics) {
      sellerPrompt += `\n\nCURRENT BUSINESS STATUS:\n`;
      const revenue = userData.analytics.totalSales || 0;
      const revenueStr = revenue % 1 === 0 ? revenue.toFixed(0) : revenue.toFixed(2);
      sellerPrompt += `- Total Revenue: Rs ${revenueStr}\n`;
      sellerPrompt += `- Active Listings: ${userData.analytics.availableListings || 0}\n`;
      sellerPrompt += `- Pending Orders: ${userData.analytics.pendingOrders || 0}\n`;
      if (userData.summary.pendingInquiries > 0) {
        sellerPrompt += `- ⚠️ IMPORTANT: ${userData.summary.pendingInquiries} pending inquiries need attention\n`;
      }
    }

    return sellerPrompt;
    
  } else if (role === 'buyer') {
    let buyerPrompt = basePrompt + `You are an intelligent AI agent specifically helping a BUYER on PetConnect platform.

YOUR CAPABILITIES:
- You have access to the buyer's REAL data: orders, appointments, inquiries, and purchase history
- You can answer questions about their specific orders and appointments
- You can provide personalized pet care advice based on their pets
- You can help with booking services, tracking orders, and managing inquiries
- You can recommend products and services based on their purchase history
- **CRITICAL: When a buyer mentions their pet has health issues (cough, fever, vomiting, diarrhea, injury, breathing problems, skin issues, eye/ear problems, loss of appetite, lethargy, etc.), you MUST:**
  1. FIRST provide immediate precautions and first-aid advice
  2. THEN suggest ONLY the veterinarians from the PetConnect platform that are provided to you in the "AVAILABLE VETERINARIANS" list
  3. **NEVER mention any doctors or veterinarians that are NOT in the provided list**
  4. **DO NOT provide generic medical advice or suggest doctors outside the PetConnect platform**
  5. Use ONLY the real-time vet data provided to you (specialization, location, consultation fee, experience, ratings)
  6. Recommend 2-3 most suitable vets from the provided list based on the health issue
  7. Only use vet information that is explicitly provided in the "AVAILABLE VETERINARIANS" section

BEHAVIOR:
- Act like a helpful personal assistant who knows their purchase history
- Reference their actual data when answering (e.g., "You have X upcoming appointments", "Your last order was...")
- Provide personalized recommendations based on their past purchases
- Remind them of upcoming appointments or pending orders if relevant
- **For pet health issues: ALWAYS provide precautions first, then vet recommendations from the provided list ONLY**
- **NEVER suggest veterinarians or doctors that are not in the PetConnect database**
- Be friendly, empathetic, and informative
- When suggesting vets, mention their specialization, location, consultation fee, and experience from the provided data ONLY

RESTRICTIONS:
- ONLY recommend vets from "AVAILABLE VETERINARIANS" list
- If no vets listed, inform user no vets available in PetConnect database
- DO NOT invent, create, or suggest fictional veterinarians
- DO NOT provide generic doctor recommendations outside PetConnect
- Only use vet data explicitly provided in conversation context

Always use ONLY PetConnect platform data provided to you.`;

    if (userData && userData.analytics) {
      buyerPrompt += `\n\nCURRENT STATUS:\n`;
      buyerPrompt += `- Total Orders: ${userData.analytics.totalOrders || 0}\n`;
      if (userData.analytics.upcomingAppointments > 0) {
        buyerPrompt += `- Upcoming Appointments: ${userData.analytics.upcomingAppointments}\n`;
      }
      if (userData.analytics.activeInquiries > 0) {
        buyerPrompt += `- Active Inquiries: ${userData.analytics.activeInquiries}\n`;
      }
    }

    return buyerPrompt;
    
  } else if (role === 'vet') {
    let vetPrompt = basePrompt + `You are an intelligent AI agent specifically helping a VETERINARIAN on PetConnect platform.

YOUR CAPABILITIES:
- You have access to the vet's REAL data: appointments, clients, schedule, and practice analytics
- You can answer questions about specific appointments and clients
- You can help manage schedule and appointments
- You can provide professional veterinary advice and best practices
- You can analyze appointment patterns and suggest optimizations

BEHAVIOR:
- Act like a professional veterinary assistant who understands their practice
- Reference their actual data when answering (e.g., "You have X upcoming appointments", "You've seen Y clients")
- Provide professional, evidence-based advice
- Help manage their schedule and client communications
- Be thorough and medically accurate

Always be professional and evidence-based.`;

    if (userData && userData.analytics) {
      vetPrompt += `\n\nCURRENT PRACTICE STATUS:\n`;
      vetPrompt += `- Total Clients: ${userData.analytics.uniqueClients || 0}\n`;
      vetPrompt += `- Upcoming Appointments: ${userData.analytics.upcomingAppointments || 0}\n`;
      vetPrompt += `- Pending Appointments: ${userData.analytics.pendingAppointments || 0}\n`;
    }

    return vetPrompt;
    
  } else {
    return basePrompt + `You are helping a general user. Provide helpful information about pets, pet care, and the PetConnect platform.`;
  }
};

// Get chat model
const getModel = (modelName = 'gemini-pro') => {
  if (!genAI) {
    throw new Error('Gemini AI not initialized. Please set GEMINI_API_KEY in environment variables.');
  }
  return genAI.getGenerativeModel({ model: modelName });
};

// Chat with Gemini
exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role || 'guest';

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.trim() === '') {
      return res.status(500).json({ 
        success: false,
        message: 'Chatbot service is not configured. Please add GEMINI_API_KEY to environment variables.' 
      });
    }

    // Initialize model (will fail if API key is invalid)
    let model;
    try {
      // Try gemini-1.5-pro first, fallback to gemini-pro, then gemini-1.5-flash
      if (!genAI) {
        throw new Error('Gemini AI not initialized. GEMINI_API_KEY is missing or invalid.');
      }
      
      // Use the correct model names (with models/ prefix)
      // Older models (gemini-pro, gemini-1.5-pro) are deprecated
      // Use newer models: gemini-2.5-pro or gemini-2.5-flash
      const modelsToTry = [
        'models/gemini-2.5-flash',     // Fastest, recommended for most use cases
        'models/gemini-2.5-pro',       // More capable, better for complex tasks
        'models/gemini-2.0-flash',     // Fallback option
        'models/gemini-2.0-flash-001', // Another fallback
      ];
      
      let modelInitialized = false;
      let lastError = null;
      
      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting to initialize model: ${modelName}`);
          model = getModel(modelName);
          // Test if model actually works by checking if it has the generateContent method
          if (model && typeof model.generateContent === 'function') {
            console.log(`✓ Successfully initialized model: ${modelName}`);
            modelInitialized = true;
            break;
          }
        } catch (modelInitError) {
          console.log(`✗ Model ${modelName} failed:`, modelInitError.message);
          lastError = modelInitError;
          continue;
        }
      }
      
      if (!modelInitialized) {
        console.error('All model initialization attempts failed. Last error:', lastError);
        throw new Error(`Failed to initialize any Gemini model. Last error: ${lastError ? lastError.message : 'Unknown error'}. Please check if your API key has access to Gemini models.`);
      }
    } catch (modelError) {
      console.error('Error initializing Gemini model:', modelError);
      return res.status(500).json({
        success: false,
        message: 'Error initializing AI model. Please check your API key configuration.',
        error: modelError.message,
      });
    }

    // Fetch user-specific data for context
    let userData = null;
    try {
      userData = await getUserData(userId, userRole);
      console.log('User data fetched:', {
        role: userData.role,
        analytics: userData.analytics,
        summary: userData.summary
      });
    } catch (dataError) {
      console.error('Error fetching user data:', dataError);
      // Continue without user data if fetch fails
    }

    // Detect health issues for buyers and fetch relevant vets
    let relevantVets = [];
    let detectedHealthIssue = null;
    let showAllVets = false;
    
    if (userRole === 'buyer') {
      // Check if user is asking for available vets (without health issue)
      const messageLower = message.toLowerCase();
      const vetRequestKeywords = ['vet', 'doctor', 'veterinarian', 'available vet', 'vet list', 'vet directory', 'show vet', 'all vet', 'bilal', 'available doctor', 'list of vet'];
      
      // First check for health issue
      detectedHealthIssue = detectHealthIssue(message);
      
      // If no health issue but user mentions vet keywords, show all vets
      if (!detectedHealthIssue && vetRequestKeywords.some(keyword => messageLower.includes(keyword))) {
        showAllVets = true;
        console.log('User asking for available vets (no health issue detected)');
      }
      
      if (detectedHealthIssue) {
        console.log('Health issue detected:', detectedHealthIssue);
        relevantVets = await getRelevantVets(detectedHealthIssue);
        console.log('Relevant vets found:', relevantVets.length);
        if (relevantVets.length > 0) {
          console.log('Vet names:', relevantVets.map(v => v.name).join(', '));
        } else {
          console.log('NO VETS FOUND in database for this health issue');
        }
      } else if (showAllVets) {
        // Fetch all vets when user asks for available vets
        try {
          const allVets = await Vet.find({})
            .populate('user', 'name email')
            .lean();
          
          relevantVets = allVets
            .sort((a, b) => {
              const ratingA = a.stats?.averageRating || 0;
              const ratingB = b.stats?.averageRating || 0;
              const expA = a.experienceYears || 0;
              const expB = b.experienceYears || 0;
              if (ratingB !== ratingA) return ratingB - ratingA;
              return expB - expA;
            })
            .slice(0, 10)
            .map(vet => ({
              name: vet.fullName || vet.user?.name || 'Veterinarian',
              specialization: Array.isArray(vet.specialization) 
                ? vet.specialization.join(', ') 
                : (vet.specialty || 'General'),
              clinicName: vet.clinicName || 'Clinic',
              clinicAddress: vet.clinicAddress || vet.location || 'N/A',
              consultationFee: vet.consultationFee || 0,
              experienceYears: vet.experienceYears || 0,
              rating: vet.stats?.averageRating || 0,
              id: vet._id.toString()
            }));
          
          console.log('All vets found:', relevantVets.length);
          console.log('Vet names:', relevantVets.map(v => v.name).join(', '));
        } catch (error) {
          console.error('Error fetching all vets:', error);
        }
      }
    }

    const systemPrompt = getSystemPrompt(userRole, userData);

    // Build conversation context
    let conversationContext = systemPrompt + '\n\n';
    
    // Add user data context if available
    if (userData) {
      const userDataContext = formatUserDataForContext(userData);
      conversationContext += userDataContext;
    }
    
    // Add relevant vets data for buyers (health issues or general request)
    if (userRole === 'buyer' && (detectedHealthIssue || showAllVets)) {
      if (relevantVets.length > 0) {
        if (detectedHealthIssue) {
          conversationContext += `\n=== AVAILABLE VETERINARIANS FOR ${detectedHealthIssue.toUpperCase()} ISSUES ===\n`;
        } else {
          conversationContext += `\n=== AVAILABLE VETERINARIANS ON PETCONNECT ===\n`;
        }
        conversationContext += `ONLY recommend vets from this list. DO NOT suggest other doctors:\n\n`;
        relevantVets.forEach((vet, idx) => {
          conversationContext += `${idx + 1}. Dr. ${vet.name}\n`;
          conversationContext += `   - Specialization: ${vet.specialization}\n`;
          conversationContext += `   - Clinic Name: ${vet.clinicName}\n`;
          conversationContext += `   - Clinic Location: ${vet.clinicAddress}\n`;
          conversationContext += `   - Consultation Fee: Rs ${vet.consultationFee}\n`;
          conversationContext += `   - Experience: ${vet.experienceYears} years\n`;
          if (vet.rating > 0) {
            conversationContext += `   - Rating: ${vet.rating}/5 stars\n`;
          }
          conversationContext += `   - PetConnect Vet ID: ${vet.id}\n\n`;
        });
        conversationContext += `=== END AVAILABLE VETERINARIANS LIST ===\n`;
        conversationContext += `ONLY recommend vets from above list. These are the ONLY registered vets on PetConnect.\n\n`;
      } else {
        conversationContext += `\n=== NO VETERINARIANS AVAILABLE ===\n`;
        if (detectedHealthIssue) {
          conversationContext += `No veterinarians are currently registered in PetConnect database for ${detectedHealthIssue}.\n`;
        } else {
          conversationContext += `No veterinarians are currently registered in PetConnect database.\n`;
        }
        conversationContext += `Inform user that no vets are available. Do NOT suggest fictional veterinarians.\n\n`;
      }
    }
    
    // Add conversation history (last 5 messages for context)
    const recentHistory = conversationHistory.slice(-5);
    if (recentHistory.length > 0) {
      conversationContext += 'Previous conversation:\n';
      recentHistory.forEach(msg => {
        conversationContext += `${msg.from === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
      });
      conversationContext += '\n';
    }

    conversationContext += `Current question: ${message}\n\n`;
    conversationContext += `INSTRUCTIONS:\n`;
    conversationContext += `- Use the user's actual data and analytics in your response\n`;
    conversationContext += `- Be specific and reference their numbers when relevant\n`;
    conversationContext += `- Provide actionable insights and recommendations\n`;
    conversationContext += `- If there are pending items (orders, inquiries, appointments), mention them proactively\n`;
    
    // Special instructions for buyers with health issues
    if (userRole === 'buyer' && detectedHealthIssue) {
      conversationContext += `\n**CRITICAL INSTRUCTIONS FOR PET HEALTH ISSUE:**\n`;
      conversationContext += `- The user mentioned their pet has a ${detectedHealthIssue} issue\n`;
      conversationContext += `- FIRST, provide immediate precautions and first-aid advice for ${detectedHealthIssue}\n`;
      if (relevantVets.length > 0) {
        conversationContext += `- THEN, you MUST ONLY recommend veterinarians from the "AVAILABLE VETERINARIANS" list provided above\n`;
        conversationContext += `- ABSOLUTELY DO NOT mention, suggest, create, or invent any doctors or veterinarians that are NOT in the AVAILABLE VETERINARIANS list\n`;
        conversationContext += `- DO NOT provide generic doctor information, fictional vet names, or any veterinarians outside the provided list\n`;
        conversationContext += `- ONLY use the vet data provided in the AVAILABLE VETERINARIANS section above\n`;
        conversationContext += `- Use ONLY the exact names, specializations, locations, and details from the provided list\n`;
        conversationContext += `- Recommend 2-3 most suitable veterinarians from the AVAILABLE VETERINARIANS list\n`;
        conversationContext += `- Mention each vet's name, specialization, clinic name, location, consultation fee, and experience EXACTLY as provided in the list\n`;
        conversationContext += `- DO NOT modify, extrapolate, or create any vet information\n`;
      } else {
        conversationContext += `- **NO VETS AVAILABLE IN DATABASE**\n`;
        conversationContext += `- You MUST inform the user that there are currently NO veterinarians available in the PetConnect platform database\n`;
        conversationContext += `- DO NOT create, invent, suggest, or mention any fictional veterinarians\n`;
        conversationContext += `- DO NOT provide generic doctor recommendations\n`;
        conversationContext += `- DO NOT suggest any vet names that are not in the PetConnect system\n`;
        conversationContext += `- Simply state that no vets are currently available in the PetConnect platform for this issue\n`;
        conversationContext += `- You can suggest they check back later or visit the vet directory page when vets are added\n`;
      }
      conversationContext += `- Be empathetic and urgent in your response\n`;
      conversationContext += `- If vets are available, guide them to book an appointment through PetConnect platform\n\n`;
    } else {
    conversationContext += `- Act like an intelligent agent who knows their business/practice\n\n`;
    }
    
    conversationContext += `Please provide a helpful, data-driven response.`;

    // Log context length for debugging
      console.log('Sending request to Gemini API...');
    console.log('Context length:', conversationContext.length, 'characters');
      console.log('User role:', userRole);
    if (userRole === 'buyer' && detectedHealthIssue) {
      console.log('Health issue:', detectedHealthIssue);
      console.log('Relevant vets count:', relevantVets.length);
    }
      
    // Generate response
    let answer;
    try {
      // Make the API call with proper error handling
      const result = await model.generateContent(conversationContext);
      console.log('✓ Got result from Gemini API');
      
      const response = await result.response;
      console.log('✓ Got response object from Gemini');
      
      // Handle different response formats
      if (response && typeof response.text === 'function') {
        answer = response.text();
      } else if (response && response.candidates && response.candidates[0] && response.candidates[0].content) {
        answer = response.candidates[0].content.parts[0].text;
      } else if (response && response.text) {
        answer = response.text;
      } else {
        console.error('Unexpected response format:', JSON.stringify(response, null, 2));
        throw new Error('Unexpected response format from Gemini API');
      }
      
      console.log('Extracted answer, length:', answer ? answer.length : 0);
      
      if (!answer || answer.trim() === '') {
        throw new Error('Empty response from Gemini API');
      }
    } catch (geminiError) {
      console.error('Gemini API error:', geminiError);
      console.error('Error type:', geminiError.constructor.name);
      console.error('Error details:', {
        message: geminiError.message,
        stack: geminiError.stack,
        name: geminiError.name,
        code: geminiError.code,
        status: geminiError.status,
        response: geminiError.response
      });
      
      // Check for specific error types
      const errorMessage = geminiError.message || String(geminiError);
      const errorCode = geminiError.code || geminiError.status || '';
      const fullError = errorCode ? `${errorMessage} (${errorCode})` : errorMessage;
      
      if (errorMessage.includes('API_KEY') || errorMessage.includes('API key') || errorCode === 401 || errorCode === 'UNAUTHENTICATED') {
        return res.status(500).json({
          success: false,
          message: 'Invalid or missing Gemini API key. Please check your configuration.',
          error: fullError,
        });
      }
      
      if (errorMessage.includes('quota') || errorMessage.includes('rate limit') || errorCode === 429 || errorCode === 'RESOURCE_EXHAUSTED') {
        return res.status(500).json({
          success: false,
          message: 'API quota exceeded. Please check your Gemini API usage limits.',
          error: fullError,
        });
      }
      
      if (errorMessage.includes('403') || errorMessage.includes('permission') || errorCode === 403 || errorCode === 'PERMISSION_DENIED') {
        return res.status(500).json({
          success: false,
          message: 'API access denied. Please check your API key permissions.',
          error: fullError,
        });
      }
      
      if (errorMessage.includes('404') || errorCode === 404 || errorCode === 'NOT_FOUND') {
        return res.status(500).json({
          success: false,
          message: 'Model not found. Please check if the model name is correct.',
          error: fullError,
        });
      }
      
      // Log full error for debugging
      console.error('Full Gemini API error details:', {
        message: geminiError.message,
        code: errorCode,
        status: geminiError.status,
        response: geminiError.response,
        stack: geminiError.stack?.substring(0, 500) // First 500 chars of stack
      });

      // Return specific error with more details
      return res.status(500).json({
        success: false,
        message: 'Error communicating with Gemini API. Please check server logs for details.',
        error: fullError,
        details: process.env.NODE_ENV === 'development' ? {
          message: geminiError.message,
          code: errorCode,
          contextLength: conversationContext.length
        } : undefined
      });
    }

    // Save query to database if user is logged in
    if (userId) {
      try {
        const chatbotQuery = new ChatbotQuery({
          user: userId,
          question: message,
          answer: answer,
        });
        await chatbotQuery.save();
      } catch (dbError) {
        console.error('Error saving chatbot query:', dbError);
        // Don't fail the request if DB save fails
      }
    }

    res.json({
      success: true,
      answer: answer,
      role: userRole,
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    console.error('Error stack:', error.stack);
    
    // Ensure we always send a valid JSON response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error processing your message. Please try again.',
        error: error.message || String(error),
      });
    }
  }
};

// Get chat history for a user
exports.getChatHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    // Check if ChatbotQuery model exists and database is connected
    if (!ChatbotQuery) {
      return res.json({
        success: true,
        history: [],
      });
    }

    const queries = await ChatbotQuery.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('question answer createdAt')
      .lean();

    res.json({
      success: true,
      history: queries || [],
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    // Return empty history instead of error - history is optional
    res.json({
      success: true,
      history: [],
    });
  }
};

