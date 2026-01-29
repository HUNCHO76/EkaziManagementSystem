import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { FormEvent, useEffect, useState } from 'react';

type Company = {
    id: number;
    name: string;
};

type JobPosting = {
    id: number;
    title: string;
    location?: string | null;
    description?: string | null;
    salary_range?: string | null;
    is_active: boolean;
    expires_at?: string | null;
    company?: Company;
};

type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

const emptyForm = {
    company_id: '',
    title: '',
    location: '',
    description: '',
    salary_range: '',
    is_active: true,
    expires_at: '',
};

export default function AdminJobs() {
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<JobPosting> | null>(null);
    const [filters, setFilters] = useState({ title: '', location: '', company: '', status: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<JobPosting | null>(null);
    const [form, setForm] = useState({ ...emptyForm });

    const fetchCompanies = async () => {
        try {
            const response = await axios.get('/api/v1/companies');
            const data = response.data.data as PaginatedResponse<Company>;
            setCompanies(data.data);
        } catch (fetchError) {
            setCompanies([]);
        }
    };

    const fetchJobs = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: String(page),
                title: filters.title,
                location: filters.location,
                company: filters.company,
                status: filters.status,
            });
            const response = await axios.get(`/api/v1/admin/jobs?${params.toString()}`);
            const data = response.data.data as PaginatedResponse<JobPosting>;
            setJobs(data.data);
            setPagination(data);
        } catch (fetchError) {
            setError('Failed to load jobs.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
        fetchJobs();
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm({ ...emptyForm });
        setShowForm(true);
    };

    const openEdit = (job: JobPosting) => {
        setEditing(job);
        setForm({
            company_id: job.company?.id ? String(job.company.id) : '',
            title: job.title ?? '',
            location: job.location ?? '',
            description: job.description ?? '',
            salary_range: job.salary_range ?? '',
            is_active: job.is_active ?? true,
            expires_at: job.expires_at ? job.expires_at.slice(0, 10) : '',
        });
        setShowForm(true);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        try {
            if (editing) {
                await axios.put(`/api/v1/jobs/${editing.id}`, {
                    ...form,
                    company_id: Number(form.company_id),
                });
            } else {
                await axios.post('/api/v1/jobs', {
                    ...form,
                    company_id: Number(form.company_id),
                });
            }
            setShowForm(false);
            setEditing(null);
            setForm({ ...emptyForm });
            fetchJobs(pagination?.current_page ?? 1);
        } catch (submitError) {
            setError('Unable to save job.');
        }
    };

    const handleDelete = async (job: JobPosting) => {
        if (!window.confirm(`Delete ${job.title}?`)) {
            return;
        }
        setError(null);
        try {
            await axios.delete(`/api/v1/jobs/${job.id}`);
            fetchJobs(pagination?.current_page ?? 1);
        } catch (deleteError) {
            setError('Unable to delete job.');
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Admin • Jobs
                    </h2>
                    <div className="flex gap-2">
                        <PrimaryButton onClick={openCreate}>Post Job</PrimaryButton>
                        <Link
                            href={route('admin.dashboard')}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                        >
                            Dashboard
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Admin Jobs" />

            <div className="py-10">
                <div className="mx-auto max-w-6xl space-y-6 sm:px-6 lg:px-8">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            fetchJobs();
                        }}
                        className="grid gap-4 rounded-lg bg-white p-4 shadow-sm md:grid-cols-5"
                    >
                        <div>
                            <InputLabel htmlFor="title" value="Job Title" />
                            <TextInput
                                id="title"
                                className="mt-1 block w-full"
                                value={filters.title}
                                onChange={(event) => setFilters({ ...filters, title: event.target.value })}
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="location" value="Location" />
                            <TextInput
                                id="location"
                                className="mt-1 block w-full"
                                value={filters.location}
                                onChange={(event) => setFilters({ ...filters, location: event.target.value })}
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="company" value="Company" />
                            <TextInput
                                id="company"
                                className="mt-1 block w-full"
                                value={filters.company}
                                onChange={(event) => setFilters({ ...filters, company: event.target.value })}
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="status" value="Status" />
                            <select
                                id="status"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={filters.status}
                                onChange={(event) => setFilters({ ...filters, status: event.target.value })}
                            >
                                <option value="">All</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div className="flex items-end gap-2">
                            <PrimaryButton type="submit" className="w-full justify-center">
                                Search
                            </PrimaryButton>
                            <SecondaryButton
                                type="button"
                                className="w-full justify-center"
                                onClick={() => {
                                    setFilters({ title: '', location: '', company: '', status: '' });
                                    fetchJobs();
                                }}
                            >
                                Reset
                            </SecondaryButton>
                        </div>
                    </form>

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {loading ? (
                                <p className="text-gray-500">Loading jobs...</p>
                            ) : jobs.length === 0 ? (
                                <p className="text-gray-500">No jobs found.</p>
                            ) : (
                                <div className="space-y-4">
                                    {jobs.map((job) => (
                                        <div key={job.id} className="rounded-lg border border-gray-200 p-4">
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {job.title}
                                                    </h3>
                                                    <p className="text-sm text-gray-500">
                                                        {job.company?.name ?? 'Company'} • {job.location || '—'}
                                                    </p>
                                                    <p className="mt-2 text-sm text-gray-600">
                                                        {job.description || 'No description provided.'}
                                                    </p>
                                                    <p className="mt-2 text-xs text-gray-500">
                                                        Status: {job.is_active ? 'Active' : 'Inactive'}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <SecondaryButton onClick={() => openEdit(job)}>
                                                        Edit
                                                    </SecondaryButton>
                                                    <SecondaryButton
                                                        onClick={() => handleDelete(job)}
                                                        className="text-red-600"
                                                    >
                                                        Delete
                                                    </SecondaryButton>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {pagination && pagination.last_page > 1 && (
                        <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>
                                Page {pagination.current_page} of {pagination.last_page}
                            </span>
                            <div className="flex gap-2">
                                <SecondaryButton
                                    onClick={() => fetchJobs(pagination.current_page - 1)}
                                    disabled={pagination.current_page <= 1}
                                >
                                    Previous
                                </SecondaryButton>
                                <SecondaryButton
                                    onClick={() => fetchJobs(pagination.current_page + 1)}
                                    disabled={pagination.current_page >= pagination.last_page}
                                >
                                    Next
                                </SecondaryButton>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Modal show={showForm} onClose={() => setShowForm(false)} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="space-y-4 p-6">
                    <h3 className="text-lg font-semibold text-gray-800">
                        {editing ? 'Edit Job' : 'Create Job'}
                    </h3>

                    <div>
                        <InputLabel htmlFor="company_id" value="Company" />
                        <select
                            id="company_id"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            value={form.company_id}
                            onChange={(event) => setForm({ ...form, company_id: event.target.value })}
                            required
                        >
                            <option value="">Select company</option>
                            {companies.map((company) => (
                                <option key={company.id} value={company.id}>
                                    {company.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="title" value="Job Title" />
                        <TextInput
                            id="title"
                            className="mt-1 block w-full"
                            value={form.title}
                            onChange={(event) => setForm({ ...form, title: event.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="location" value="Location" />
                        <TextInput
                            id="location"
                            className="mt-1 block w-full"
                            value={form.location}
                            onChange={(event) => setForm({ ...form, location: event.target.value })}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="salary_range" value="Salary Range" />
                        <TextInput
                            id="salary_range"
                            className="mt-1 block w-full"
                            value={form.salary_range}
                            onChange={(event) => setForm({ ...form, salary_range: event.target.value })}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="expires_at" value="Expires At" />
                        <TextInput
                            id="expires_at"
                            type="date"
                            className="mt-1 block w-full"
                            value={form.expires_at}
                            onChange={(event) => setForm({ ...form, expires_at: event.target.value })}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            id="is_active"
                            type="checkbox"
                            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                            checked={form.is_active}
                            onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                        />
                        <label htmlFor="is_active" className="text-sm text-gray-700">
                            Job is active
                        </label>
                    </div>

                    <div>
                        <InputLabel htmlFor="description" value="Description" />
                        <textarea
                            id="description"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            rows={4}
                            value={form.description}
                            onChange={(event) => setForm({ ...form, description: event.target.value })}
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <SecondaryButton type="button" onClick={() => setShowForm(false)}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton type="submit">
                            {editing ? 'Update Job' : 'Create Job'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}