import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { PageProps } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import axios from 'axios';
import { FormEvent, useEffect, useState } from 'react';

type Company = {
    id: number;
    name: string;
    location?: string | null;
    description?: string | null;
    contact_email?: string | null;
    contact_phone?: string | null;
    website?: string | null;
};

type JobPosting = {
    id: number;
    title: string;
    location?: string | null;
    description?: string | null;
    salary_range?: string | null;
    is_active: boolean;
    expires_at?: string | null;
};

type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
};

const emptyJobForm = {
    title: '',
    location: '',
    description: '',
    salary_range: '',
    is_active: true,
    expires_at: '',
};

type Props = PageProps & {
    userRole: string;
};

export default function CompaniesIndex({ auth, userRole }: Props) {
    const [company, setCompany] = useState<Company | null>(null);
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<JobPosting> | null>(null);
    const [loading, setLoading] = useState(false);
    const [companiesLoading, setCompaniesLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showJobForm, setShowJobForm] = useState(false);
    const [jobForm, setJobForm] = useState({ ...emptyJobForm });
    const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
    const [allCompanies, setAllCompanies] = useState<Company[]>([]);
    const [companiesPagination, setCompaniesPagination] = useState<PaginatedResponse<Company> | null>(null);

    // Load company and jobs for company users
    useEffect(() => {
        if (userRole === 'company') {
            fetchCompanyData();
        } else {
            fetchAllCompanies();
        }
    }, [userRole]);

    const fetchCompanyData = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/v1/companies');
            const paginationData = response.data.data;
            const companies = paginationData.data || [];
            if (companies.length > 0) {
                setCompany(companies[0]);
                fetchJobsForCompany(companies[0].id);
            }
        } catch (err) {
            setError('Failed to load company data.');
        } finally {
            setLoading(false);
        }
    };

    const fetchJobsForCompany = async (companyId: number, page = 1) => {
        try {
            const response = await axios.get(`/api/v1/companies/${companyId}/jobs?page=${page}`);
            const paginationData = response.data.data;
            setJobs(paginationData.data || []);
            setPagination(paginationData);
        } catch (err) {
            setError('Failed to load jobs.');
        }
    };

    const fetchAllCompanies = async (page = 1) => {
        setCompaniesLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/v1/companies?page=${page}`);
            const paginationData = response.data.data;
            setAllCompanies(paginationData.data || []);
            setCompaniesPagination(paginationData);
        } catch (err) {
            setError('Failed to load companies.');
        } finally {
            setCompaniesLoading(false);
        }
    };

    const openCreateJob = () => {
        setEditingJob(null);
        setJobForm({ ...emptyJobForm });
        setShowJobForm(true);
    };

    const openEditJob = (job: JobPosting) => {
        setEditingJob(job);
        setJobForm({
            title: job.title ?? '',
            location: job.location ?? '',
            description: job.description ?? '',
            salary_range: job.salary_range ?? '',
            is_active: job.is_active,
            expires_at: job.expires_at ?? '',
        });
        setShowJobForm(true);
    };

    const handleJobSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        try {
            if (company) {
                if (editingJob) {
                    await axios.put(`/api/v1/jobs/${editingJob.id}`, jobForm);
                } else {
                    await axios.post(`/api/v1/companies/${company.id}/jobs`, jobForm);
                }
                setShowJobForm(false);
                setJobForm({ ...emptyJobForm });
                setEditingJob(null);
                if (company) {
                    fetchJobsForCompany(company.id, pagination?.current_page ?? 1);
                }
            }
        } catch (submitError) {
            setError('Unable to save job posting.');
        }
    };

    const handleDeleteJob = async (job: JobPosting) => {
        if (!window.confirm(`Delete ${job.title}?`)) {
            return;
        }

        setError(null);
        try {
            await axios.delete(`/api/v1/jobs/${job.id}`);
            if (company) {
                fetchJobsForCompany(company.id, pagination?.current_page ?? 1);
            }
        } catch (deleteError) {
            setError('Unable to delete job posting.');
        }
    };

    if (userRole === 'company') {
        return (
            <AuthenticatedLayout
                header={
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Company Dashboard
                        </h2>
                        <div className="flex gap-2">
                            <Link
                                href={route('jobs.create')}
                                className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-indigo-700 focus:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-indigo-900"
                            >
                                + Post Job
                            </Link>
                        </div>
                    </div>
                }
            >
                <Head title="Company Dashboard" />

                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                        {error && (
                            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {/* Company Info Card */}
                        {company && (
                            <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {company.name}
                                            </h3>
                                            {company.location && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    📍 {company.location}
                                                </p>
                                            )}
                                        </div>
                                        <Link
                                            href={route('companies.show', company.id)}
                                            className="text-indigo-600 hover:text-indigo-900 font-medium text-sm"
                                        >
                                            Edit Company
                                        </Link>
                                    </div>

                                    {company.description && (
                                        <p className="text-gray-700 mb-4">{company.description}</p>
                                    )}

                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        {company.contact_email && (
                                            <div>
                                                <span className="text-gray-600">Email:</span>
                                                <p className="text-gray-900">{company.contact_email}</p>
                                            </div>
                                        )}
                                        {company.contact_phone && (
                                            <div>
                                                <span className="text-gray-600">Phone:</span>
                                                <p className="text-gray-900">{company.contact_phone}</p>
                                            </div>
                                        )}
                                        {company.website && (
                                            <div className="col-span-2">
                                                <span className="text-gray-600">Website:</span>
                                                <p className="text-gray-900">
                                                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">
                                                        {company.website}
                                                    </a>
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Job Postings */}
                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                    Job Postings ({jobs.length})
                                </h3>

                                {jobs.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">
                                        No job postings yet.{' '}
                                        <button
                                            onClick={openCreateJob}
                                            className="text-indigo-600 hover:text-indigo-900 font-medium"
                                        >
                                            Create your first job posting
                                        </button>
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {jobs.map((job) => (
                                            <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900">{job.title}</h4>
                                                        {job.location && (
                                                            <p className="text-sm text-gray-600">📍 {job.location}</p>
                                                        )}
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                        job.is_active
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {job.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>

                                                {job.description && (
                                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                        {job.description}
                                                    </p>
                                                )}

                                                {job.salary_range && (
                                                    <p className="text-sm text-gray-700 mb-3">
                                                        💰 {job.salary_range}
                                                    </p>
                                                )}

                                                <div className="flex gap-2">
                                                    <Link
                                                        href={route('jobs.applications', job.id)}
                                                        className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                                    >
                                                        View Applications
                                                    </Link>
                                                    <button
                                                        onClick={() => openEditJob(job)}
                                                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteJob(job)}
                                                        className="text-red-600 hover:text-red-900 text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Job Form Modal */}
                <Modal show={showJobForm} onClose={() => setShowJobForm(false)} maxWidth="2xl">
                    <form onSubmit={handleJobSubmit} className="space-y-4 p-6">
                        <h3 className="text-lg font-semibold text-gray-800">
                            {editingJob ? 'Edit Job Posting' : 'Create Job Posting'}
                        </h3>

                        <div>
                            <InputLabel htmlFor="title" value="Job Title *" />
                            <TextInput
                                id="title"
                                type="text"
                                value={jobForm.title}
                                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                                className="mt-1 block w-full"
                                required
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="location" value="Location" />
                            <TextInput
                                id="location"
                                type="text"
                                value={jobForm.location}
                                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea
                                id="description"
                                value={jobForm.description}
                                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                rows={4}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="salary_range" value="Salary Range" />
                            <TextInput
                                id="salary_range"
                                type="text"
                                value={jobForm.salary_range}
                                onChange={(e) => setJobForm({ ...jobForm, salary_range: e.target.value })}
                                className="mt-1 block w-full"
                                placeholder="e.g., $50,000 - $70,000"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="expires_at" value="Expires At" />
                            <TextInput
                                id="expires_at"
                                type="date"
                                value={jobForm.expires_at}
                                onChange={(e) => setJobForm({ ...jobForm, expires_at: e.target.value })}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div className="flex items-center">
                            <input
                                id="is_active"
                                type="checkbox"
                                checked={jobForm.is_active}
                                onChange={(e) => setJobForm({ ...jobForm, is_active: e.target.checked })}
                                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                            />
                            <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                                Active Job Posting
                            </label>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <SecondaryButton onClick={() => setShowJobForm(false)} type="button">
                                Cancel
                            </SecondaryButton>
                            <PrimaryButton type="submit">
                                {editingJob ? 'Update Job' : 'Post Job'}
                            </PrimaryButton>
                        </div>
                    </form>
                </Modal>
            </AuthenticatedLayout>
        );
    }

    // Admin view - show all companies
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Companies
                    </h2>
                    <div className="flex gap-2">
                        <Link
                            href={route('companies.create')}
                            className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-indigo-700 focus:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-indigo-900"
                        >
                            + Add Company
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Companies" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {companiesLoading ? (
                                <p className="text-gray-500">Loading companies...</p>
                            ) : allCompanies.length === 0 ? (
                                <p className="text-gray-500">No companies found.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Name
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Location
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Contact
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {allCompanies.map((comp) => (
                                                <tr key={comp.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Link
                                                            href={route('companies.show', comp.id)}
                                                            className="font-medium text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            {comp.name}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {comp.location || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {comp.contact_email || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <Link
                                                            href={route('companies.show', comp.id)}
                                                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                                                        >
                                                            View
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
