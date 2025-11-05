import React, { useState, useEffect } from "react";
import {
  Users,
  Calendar,
  DollarSign,
  Activity,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
} from "lucide-react";

const API_BASE = "/api"; 

const GymManagementSystem = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [members, setMembers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [payments, setPayments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data from backend
  const fetchData = async (endpoint, setter) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}${endpoint}`);
      if (!response.ok) throw new Error(`Failed to fetch ${endpoint}`);
      const data = await response.json();
      setter(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load all data on mount or tab change
  useEffect(() => {
    fetchData("/members", setMembers);
    fetchData("/memberships", setMemberships);
    fetchData("/payments", setPayments);
    fetchData("/classes", setClasses);
  }, [activeTab]); // Refreshes on tab switch

  // Dashboard stats fetch
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalClasses: 0,
    monthlyRevenue: 0,
  });
  useEffect(() => {
    if (activeTab === "dashboard") {
      fetch(`${API_BASE}/dashboard/stats`)
        .then((res) => res.json())
        .then(setStats)
        .catch((err) => setError(err.message));
    }
  }, [activeTab]);

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  // API request helper
  const apiRequest = async (url, options = {}) => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok)
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      return response.json();
    } catch (err) {
      console.error(err);
      setError(err.message);
      throw err;
    }
  };

  const handleSubmit = async (e, data) => {
    e.preventDefault();
    const endpoint = `/${modalType}s`;
    let url, method;
    if (editingItem) {
      url = `${API_BASE}${endpoint}/${editingItem.id}`;
      method = "PUT";
    } else {
      url = `${API_BASE}${endpoint}`;
      method = "POST";
    }
    try {
      await apiRequest(url, { method, body: JSON.stringify(data) });
      // Refresh the list
      const setter =
        modalType === "members"
          ? setMembers
          : modalType === "memberships"
          ? setMemberships
          : modalType === "classes"
          ? setClasses
          : setPayments;
      fetchData(endpoint, setter);
      closeModal();
    } catch (err) {
      // Error set in apiRequest
    }
  };

  const handleDelete = async (type, id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      const endpoint = `/${type}s/${id}`;
      try {
        await apiRequest(`${API_BASE}${endpoint}`, { method: "DELETE" });
        // Refresh the list
        const setter =
          type === "member"
            ? setMembers
            : type === "membership"
            ? setMemberships
            : type === "class"
            ? setClasses
            : setPayments;
        const fetchEndpoint = `/${
          type === "member"
            ? "members"
            : type === "membership"
            ? "memberships"
            : type + "s"
        }`;
        fetchData(fetchEndpoint, setter);
      } catch (err) {
        // Error set
      }
    }
  };

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white rounded-lg shadow-md p-6 flex items-center space-x-4">
      <div className={`${color} p-3 rounded-lg`}>
        <Icon className="text-white" size={24} />
      </div>
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );

  const filteredMembers = members.filter(
    (m) =>
      (m.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading)
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        Loading...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center text-red-600">
        Error: {error}
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold flex items-center">
            <Activity className="mr-2" size={32} />
            FitHub Gym Management
          </h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex space-x-2 mb-6 overflow-x-auto">
          {["dashboard", "members", "memberships", "payments", "classes"].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === tab
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            )
          )}
        </div>

        {activeTab === "dashboard" && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={Users}
                title="Total Members"
                value={stats.totalMembers}
                color="bg-blue-500"
              />
              <StatCard
                icon={Activity}
                title="Active Members"
                value={stats.activeMembers}
                color="bg-green-500"
              />
              <StatCard
                icon={Calendar}
                title="Total Classes"
                value={stats.totalClasses}
                color="bg-purple-500"
              />
              <StatCard
                icon={DollarSign}
                title="Monthly Revenue"
                value={`$${stats.monthlyRevenue.toFixed(2)}`}
                color="bg-yellow-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold mb-4 text-gray-800">
                  Recent Payments
                </h3>
                <div className="space-y-3">
                  {payments.slice(0, 5).map((payment) => (
                    <div
                      key={payment.id}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {payment.member_name || payment.memberName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {payment.payment_date || payment.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-800">
                          ${payment.amount}
                        </p>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            payment.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold mb-4 text-gray-800">
                  Class Enrollment
                </h3>
                <div className="space-y-4">
                  {classes.map((cls) => (
                    <div key={cls.id}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {cls.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {cls.enrolled}/{cls.capacity}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${(cls.enrolled / cls.capacity) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "members" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Members</h2>
              <button
                onClick={() => openModal("member")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
              >
                <Plus size={20} className="mr-2" />
                Add Member
              </button>
            </div>

            <div className="mb-4">
              <div className="relative">
                <Search
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Join Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {member.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {member.email}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {member.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {member.join_date || member.joinDate}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            member.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button
                          onClick={() => openModal("member", member)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete("member", member.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "memberships" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Membership Plans
              </h2>
              <button
                onClick={() => openModal("membership")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
              >
                <Plus size={20} className="mr-2" />
                Add Plan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {memberships.map((plan) => (
                <div
                  key={plan.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
                >
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600 mb-4">
                    ${plan.price}
                  </p>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Duration: {plan.duration} days
                  </p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openModal("membership", plan)}
                      className="flex-1 bg-blue-100 text-blue-600 px-4 py-2 rounded hover:bg-blue-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete("membership", plan.id)}
                      className="flex-1 bg-red-100 text-red-600 px-4 py-2 rounded hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Payments</h2>
              <button
                onClick={() => openModal("payment")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
              >
                <Plus size={20} className="mr-2" />
                Add Payment
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Plan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {payment.member_name || payment.memberName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {payment.plan}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        ${payment.amount}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {payment.payment_date || payment.date}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            payment.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button
                          onClick={() => openModal("payment", payment)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete("payment", payment.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "classes" && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Classes</h2>
              <button
                onClick={() => openModal("class")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
              >
                <Plus size={20} className="mr-2" />
                Add Class
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
                >
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {cls.name}
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Instructor: {cls.instructor}
                  </p>
                  <p className="text-gray-600 mb-4">Schedule: {cls.schedule}</p>
                  <div className="mb-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Enrollment</span>
                      <span className="text-sm font-medium">
                        {cls.enrolled}/{cls.capacity}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(cls.enrolled / cls.capacity) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openModal("class", cls)}
                      className="flex-1 bg-blue-100 text-blue-600 px-4 py-2 rounded hover:bg-blue-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete("class", cls.id)}
                      className="flex-1 bg-red-100 text-red-600 px-4 py-2 rounded hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          type={modalType}
          item={editingItem}
          onClose={closeModal}
          onSubmit={handleSubmit}
          members={members}
          memberships={memberships}
        />
      )}
    </div>
  );
};

const Modal = ({ type, item, onClose, onSubmit, members, memberships }) => {
  const [formData, setFormData] = useState(item || {});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // For payments: Auto-fill linked fields
  const handlePaymentChange = (e) => {
    if (e.target.name === "memberId") {
      const member = members.find((m) => m.id === parseInt(e.target.value));
      setFormData({
        ...formData,
        memberId: parseInt(e.target.value),
        memberName: member?.name,
      });
    } else if (e.target.name === "plan") {
      const plan = memberships.find((p) => p.name === e.target.value);
      setFormData({
        ...formData,
        plan: e.target.value,
        amount: plan?.price || formData.amount,
      });
    } else {
      handleChange(e);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">
            {item ? "Edit" : "Add"}{" "}
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={(e) => onSubmit(e, formData)} className="p-6 space-y-4">
          {type === "member" && (
            <>
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone"
                value={formData.phone || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="date"
                name="joinDate" // Sent as join_date in backend
                value={formData.joinDate || formData.join_date || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                name="status"
                value={formData.status || "Active"}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </>
          )}

          {type === "membership" && (
            <>
              <input
                type="text"
                name="name"
                placeholder="Plan Name"
                value={formData.name || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="number"
                name="duration"
                placeholder="Duration (days)"
                value={formData.duration || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="number"
                step="0.01"
                name="price"
                placeholder="Price"
                value={formData.price || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <textarea
                name="description"
                placeholder="Description"
                value={formData.description || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
                required
              />
            </>
          )}

          {type === "class" && (
            <>
              <input
                type="text"
                name="name"
                placeholder="Class Name"
                value={formData.name || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="text"
                name="instructor"
                placeholder="Instructor"
                value={formData.instructor || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="text"
                name="schedule"
                placeholder="Schedule (e.g., Mon/Wed 9:00 AM)"
                value={formData.schedule || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="number"
                name="capacity"
                placeholder="Capacity"
                value={formData.capacity || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="number"
                name="enrolled"
                placeholder="Enrolled"
                value={formData.enrolled || 0}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </>
          )}

          {type === "payment" && (
            <>
              <select
                name="memberId"
                value={formData.memberId || ""}
                onChange={handlePaymentChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Member</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <select
                name="plan"
                value={formData.plan || ""}
                onChange={handlePaymentChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Plan</option>
                {memberships.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} - ${p.price}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                name="amount"
                placeholder="Amount"
                value={formData.amount || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="date"
                name="paymentDate" // Sent as payment_date in backend
                value={
                  formData.paymentDate ||
                  formData.date ||
                  formData.payment_date ||
                  ""
                }
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                name="status"
                value={formData.status || "Pending"}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>{" "}
                {/* Matches backend enum */}
              </select>
            </>
          )}

          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {item ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GymManagementSystem;
