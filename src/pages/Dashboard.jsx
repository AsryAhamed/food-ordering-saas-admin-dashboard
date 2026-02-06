import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    activeRestaurants: 0,
    inactiveRestaurants: 0,
    freeRestaurants: 0,
    basicRestaurants: 0,
    proRestaurants: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getRestaurants();
      const restaurants = response.data.restaurants;

      const calculatedStats = {
        totalRestaurants: restaurants.length,
        activeRestaurants: restaurants.filter(r => r.subscription_active).length,
        inactiveRestaurants: restaurants.filter(r => !r.subscription_active).length,
        freeRestaurants: restaurants.filter(r => r.subscription_plan === 'free').length,
        basicRestaurants: restaurants.filter(r => r.subscription_plan === 'basic').length,
        proRestaurants: restaurants.filter(r => r.subscription_plan === 'pro').length
      };

      setStats(calculatedStats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Restaurants',
      value: stats.totalRestaurants,
      change: '+12%',
      trend: 'up',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      gradient: 'from-blue-500 to-blue-600',
      lightBg: 'bg-blue-50',
      darkText: 'text-blue-600'
    },
    {
      title: 'Active Subscriptions',
      value: stats.activeRestaurants,
      change: '+8%',
      trend: 'up',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      gradient: 'from-green-500 to-emerald-600',
      lightBg: 'bg-green-50',
      darkText: 'text-green-600'
    },
    {
      title: 'Inactive Accounts',
      value: stats.inactiveRestaurants,
      change: '-3%',
      trend: 'down',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
        </svg>
      ),
      gradient: 'from-red-500 to-rose-600',
      lightBg: 'bg-red-50',
      darkText: 'text-red-600'
    },
    {
      title: 'Revenue This Month',
      value: '$12,543',
      change: '+23%',
      trend: 'up',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      gradient: 'from-purple-500 to-indigo-600',
      lightBg: 'bg-purple-50',
      darkText: 'text-purple-600'
    }
  ];

  const planCards = [
    {
      title: 'Free Plan',
      value: stats.freeRestaurants,
      percentage: stats.totalRestaurants > 0 ? Math.round((stats.freeRestaurants / stats.totalRestaurants) * 100) : 0,
      color: 'bg-gray-500',
      lightBg: 'bg-gray-50',
      icon: '🆓'
    },
    {
      title: 'Basic Plan',
      value: stats.basicRestaurants,
      percentage: stats.totalRestaurants > 0 ? Math.round((stats.basicRestaurants / stats.totalRestaurants) * 100) : 0,
      color: 'bg-yellow-500',
      lightBg: 'bg-yellow-50',
      icon: '⭐'
    },
    {
      title: 'Pro Plan',
      value: stats.proRestaurants,
      percentage: stats.totalRestaurants > 0 ? Math.round((stats.proRestaurants / stats.totalRestaurants) * 100) : 0,
      color: 'bg-purple-500',
      lightBg: 'bg-purple-50',
      icon: '👑'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl p-8 sm:p-10">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="relative">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Welcome Back! 👋
          </h2>
          <p className="text-blue-100 text-lg max-w-2xl">
            Here's what's happening with your restaurant network today
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <span className="w-1 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full mr-3"></span>
          Overview Statistics
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className="relative group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 overflow-hidden card-hover"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-bl-full transition-all duration-300 group-hover:scale-150`}></div>
              
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                    <div className="text-white">
                      {stat.icon}
                    </div>
                  </div>
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    stat.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    <svg className={`w-4 h-4 ${stat.trend === 'up' ? 'rotate-0' : 'rotate-180'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>{stat.change}</span>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm font-medium mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Plans Distribution */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <span className="w-1 h-6 bg-gradient-to-b from-purple-600 to-pink-600 rounded-full mr-3"></span>
          Subscription Distribution
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {planCards.map((plan, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 card-hover"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">{plan.icon}</span>
                <div className={`${plan.color} w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-lg`}>
                  {plan.percentage}%
                </div>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">{plan.title}</h4>
              <div className="flex items-baseline space-x-2">
                <p className="text-3xl font-bold text-gray-900">{plan.value}</p>
                <p className="text-sm text-gray-600">restaurants</p>
              </div>
              <div className="mt-4 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`${plan.color} h-full rounded-full transition-all duration-500`}
                  style={{ width: `${plan.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <span className="w-1 h-6 bg-gradient-to-b from-green-600 to-teal-600 rounded-full mr-3"></span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/restaurants')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 text-left card-hover"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg mb-1">Add Restaurant</h4>
                  <p className="text-sm text-gray-600">Create a new restaurant account</p>
                </div>
              </div>
              <svg className="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => navigate('/restaurants')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 text-left card-hover"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-lg mb-1">View All Restaurants</h4>
                  <p className="text-sm text-gray-600">Manage existing restaurants</p>
                </div>
              </div>
              <svg className="w-6 h-6 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <span className="w-1 h-6 bg-gradient-to-b from-orange-600 to-red-600 rounded-full mr-3"></span>
          Recent Activity
        </h3>
        <div className="space-y-4">
          {[
            { action: 'New restaurant registered', time: '2 minutes ago', icon: '🎉', color: 'bg-green-100 text-green-600' },
            { action: 'Subscription renewed', time: '1 hour ago', icon: '💳', color: 'bg-blue-100 text-blue-600' },
            { action: 'Account activated', time: '3 hours ago', icon: '✅', color: 'bg-purple-100 text-purple-600' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 ${activity.color} rounded-xl flex items-center justify-center text-2xl`}>
                  {activity.icon}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;