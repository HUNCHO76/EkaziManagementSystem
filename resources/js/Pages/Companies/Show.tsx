import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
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

type PagePropsWithCompanyId = PageProps & {
    companyId: number;
};

type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

const emptyJobForm = {
    title: '',
    location: '',
    description: '',
    salary_range: '',
    is_active: true,
    expires_at: '',
};

export default function CompanyShow() {
    const { companyId } = usePage<PagePropsWithCompanyId>().props;
    const [company, setCompany] = useState<Company | null>(null);
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<JobPosting> | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<JobPosting | null>(null);
    const [form, setForm] = useState({ ...emptyJobForm });

    const fetchCompany = async () => {
        try {
            const response = await axios.get(`/api/v1/companies/${companyId}`);
            setCompany(response.data.data as Company);
        } catch (fetchError) {
            setError('Failed to load company details.');
        }
    };

    const fetchJobs = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/v1/companies/${companyId}/jobs?page=${page}`);
            const data = response.data.data as PaginatedResponse<JobPosting>;
            setJobs(data.data);
            setPagination(data);
        } catch (fetchError) {
            setError('Failed to load job postings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompany();
        fetchJobs();
    }, [companyId]);

    const openCreate = () => {
        setEditing(null);
        setForm({ ...emptyJobForm });
        setShowForm(true);
    };

    const openEdit = (job: JobPosting) => {
        setEditing(job);
        setForm({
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
                await axios.put(`/api/v1/jobs/${editing.id}`, form);
            } else {
                await axios.post(`/api/v1/companies/${companyId}/jobs`, form);
            }
            setShowForm(false);
            setEditing(null);
            setForm({ ...emptyJobForm });
            fetchJobs(pagination?.current_page ?? 1);
        } catch (submitError) {
            setError('Unable to save job posting.');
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
            setError('Unable to delete job posting.');
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        {company ? company.name : 'Company Details'}
                    </h2>
                    <PrimaryButton onClick={openCreate}>Post Job</PrimaryButton>
                </div>
            }
        >
            <Head title="Company Details" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {company && (
                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm uppercase text-gray-500">Location</p>
                                        <p className="text-gray-900">
                                            {company.location || 'Not provided'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase text-gray-500">Contact Email</p>
                                        <p className="text-gray-900">
                                            {company.contact_email || 'Not provided'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase text-gray-500">Contact Phone</p>
                                        <p className="text-gray-900">
                                            {company.contact_phone || 'Not provided'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm uppercase text-gray-500">Website</p>
                                        <p className="text-gray-900">
                                            {company.website || 'Not provided'}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <p className="text-sm uppercase text-gray-500">Description</p>
                                    <p className="text-gray-700">
                                        {company.description || 'No description available.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h3 className="text-lg font-semibold text-gray-800">Job Postings</h3>
                            <Link
                                href={route('companies.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                            >
                                Back to Companies
                            </Link>
                        </div>
                        <div className="p-6">
                            {loading ? (
                                <p className="text-gray-500">Loading job postings...</p>
                            ) : jobs.length === 0 ? (
                                <p className="text-gray-500">No job postings yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {jobs.map((job) => (
                                        <div
                                            key={job.id}
                                            className="rounded-lg border border-gray-200 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div>
                                                    <h4 className="text-lg font-semibold text-gray-900">
                                                        {job.title}
                                                    </h4>
                                                    <p className="text-sm text-gray-500">
                                                        {job.location || 'Location not specified'}
                                                    </p>
                                                    <p className="mt-2 text-sm text-gray-600">
                                                        {job.description || 'No description provided.'}
                                                    </p>
                                                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
                                                        <span>
                                                            Status: {job.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                        {job.expires_at && (
                                                            <span>Expires: {job.expires_at.slice(0, 10)}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Link
                                                        href={route('jobs.show', job.id)}
                                                        className="rounded-md bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
                                                    >
                                                        View Job
                                                    </Link>
                                                    <Link
                                                        href={route('jobs.applications', job.id)}
                                                        className="rounded-md bg-gray-50 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                                                    >
                                                        Applications
                                                    </Link>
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
                        {editing ? 'Edit Job Posting' : 'Post a Job'}
                    </h3>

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