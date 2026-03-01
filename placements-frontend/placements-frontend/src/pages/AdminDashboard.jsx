import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    packageAmount: "",
    eligibility: "",
    status: "OPEN",
  });

  // Modal State
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [applications, setApplications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/admin/companies");
      setCompanies(response.data);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8080/api/admin/add-company", formData);
      setFormData({ name: "", role: "", packageAmount: "", eligibility: "", status: "OPEN" });
      fetchCompanies();
    } catch (error) {
      console.error("Error adding company:", error);
    }
  };

  const handleViewApplications = async (company) => {
    setSelectedCompany(company);
    try {
      const res = await axios.get(`http://localhost:8080/api/admin/applications/${company.id}`);
      setApplications(res.data);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching applications", error);
    }
  };

  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    const formData = new FormData();
    formData.append("file", uploadFile);

    try {
      await axios.post(`http://localhost:8080/api/admin/upload-results/${selectedCompany.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      alert("CSV Uploaded Successfully!");
      // refresh applications
      handleViewApplications(selectedCompany);
      setUploadFile(null);
    } catch (error) {
      alert("Error uploading CSV");
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">

      <div className="px-4 py-4 sm:px-0 flex justify-between items-center mb-8 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Link
          to="/admin/company-analytics"
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md shadow-sm font-medium transition-colors"
        >
          View AI Analytics
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* Form Column */}
        <div className="bg-white shadow rounded-lg p-6 xl:col-span-1 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Add New Company</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <input type="text" name="role" value={formData.role} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Package Amount (LPA)</label>
              <input type="text" name="packageAmount" value={formData.packageAmount} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Eligibility (e.g. 7+ CGPA)</label>
              <input type="text" name="eligibility" value={formData.eligibility} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-white">
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Add Company
            </button>
          </form>
        </div>

        {/* List Column */}
        <div className="bg-white shadow rounded-lg border border-gray-100 xl:col-span-2 overflow-hidden">
          <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center text-sm">
            <h3 className="text-xl font-semibold text-gray-800">Listed Companies</h3>
            <span className="inline-flex items-center px-3 py-0.5 rounded-full font-medium bg-indigo-100 text-indigo-800">
              Total: {companies.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {companies.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">No companies listed yet.</td>
                  </tr>
                ) : (
                  companies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{company.name}</div>
                        <div className="text-xs text-gray-500">Pkg: {company.packageAmount}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{company.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${company.status === 'OPEN' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {company.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handleViewApplications(company)}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          Manage Applications
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Manage Applications Modal */}
      {showModal && selectedCompany && (
        <div className="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowModal(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-xl leading-6 font-bold text-gray-900" id="modal-title">
                    Applications: {selectedCompany.name} ({selectedCompany.role})
                  </h3>

                  {/* Upload CSV Form */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg text-left border border-gray-200 text-sm border-dashed">
                    <p className="font-semibold mb-2">Upload Results CSV</p>
                    <p className="text-xs text-gray-500 mb-4">Format: <code>email,status</code> (e.g. <code>student@gmail.com,SELECTED</code>)</p>
                    <form onSubmit={handleCsvUpload} className="flex gap-4">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={(e) => setUploadFile(e.target.files[0])}
                        className="flex-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        required
                      />
                      <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow-sm font-medium transition-colors">
                        Upload
                      </button>
                    </form>
                  </div>

                  {/* Applicants List */}
                  <div className="mt-6 text-left">
                    <h4 className="font-semibold text-gray-800 mb-3 border-b pb-2">Applicant List</h4>
                    {applications.length === 0 ? (
                      <p className="text-sm text-gray-500">No students have applied yet.</p>
                    ) : (
                      <ul className="divide-y divide-gray-200 border rounded-md max-h-64 overflow-y-auto">
                        {applications.map((app) => (
                          <li key={app.id} className="p-3 flex justify-between items-center text-sm">
                            <span className="font-medium text-gray-900">{app.userEmail}</span>
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${app.status === 'APPLIED' ? 'bg-yellow-100 text-yellow-800' : app.status === 'SELECTED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {app.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                </div>
              </div>
              <div className="mt-5 sm:mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;