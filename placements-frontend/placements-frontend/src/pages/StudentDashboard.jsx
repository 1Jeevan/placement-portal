import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const compRes = await axios.get("http://localhost:8080/api/student/companies");
      setCompanies(compRes.data);

      if (user?.email) {
        const appRes = await axios.get(`http://localhost:8080/api/student/applications?email=${user.email}`);
        setApplications(appRes.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleApply = async (companyId) => {
    if (!user) return;
    setLoading(true);
    try {
      await axios.post("http://localhost:8080/api/student/apply", {
        userEmail: user.email,
        companyId: companyId
      });
      alert("Application submitted!");
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to apply");
    } finally {
      setLoading(false);
    }
  };

  const getCompanyDetails = (companyId) => {
    return companies.find((c) => c.id === companyId) || { name: "Unknown", role: "Unknown" };
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 space-y-12">

      {/* 1. Open Placement Drives */}
      <div className="px-4 py-4 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
        <p className="text-gray-600 mb-8">View and track all open placement opportunities.</p>

        {companies.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow border border-gray-100">
            <h3 className="mt-2 text-sm font-medium text-gray-900">No Open Companies</h3>
            <p className="mt-1 text-sm text-gray-500">Currently, there are no open placement drives available. Please check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => {
              const hasApplied = applications.some((app) => app.companyId === company.id);

              return (
                <div key={company.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl leading-6 font-bold text-gray-900">{company.name}</h3>
                        <p className="mt-1 max-w-2xl text-sm text-indigo-600 font-medium">{company.role}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-col space-y-2">
                      <div className="flex items-center text-sm text-gray-500">
                        <span className="font-semibold text-gray-700 mr-2">Package:</span> {company.packageAmount}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <span className="font-semibold text-gray-700 mr-2">Eligibility:</span> {company.eligibility}
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-4 sm:px-6">
                    {hasApplied ? (
                      <button disabled className="w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-200 cursor-not-allowed">
                        Already Applied
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApply(company.id)}
                        disabled={loading}
                        className="w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200"
                      >
                        {loading ? "Applying..." : "Apply Now"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. My Applications */}
      <div className="px-4 py-4 sm:px-0">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-2">My Applications</h2>

        {applications.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg shadow border border-gray-100">
            <p className="text-sm text-gray-500">You haven't applied to any companies yet.</p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md border border-gray-200">
            <ul className="divide-y divide-gray-200">
              {applications.map((app) => {
                const comp = getCompanyDetails(app.companyId);
                let badgeColor = "bg-yellow-100 text-yellow-800"; // APPLIED
                if (app.status === "SELECTED" || app.status.toLowerCase().includes("selected")) badgeColor = "bg-green-100 text-green-800";
                if (app.status === "REJECTED" || app.status.toLowerCase().includes("failed")) badgeColor = "bg-red-100 text-red-800";

                return (
                  <li key={app.id}>
                    <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-medium text-indigo-600 truncate">{comp.name}</h3>
                        <p className="mt-1 flex items-center text-sm text-gray-500">Role: {comp.role}</p>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${badgeColor}`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

    </div>
  );
};

export default StudentDashboard;