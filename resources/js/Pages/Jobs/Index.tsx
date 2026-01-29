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

const emptyApplication = {
    full_name: '',
    email: '',
    cv_link: '',
    cover_letter: '',
};

export default function JobsIndex() {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const isCompany = user?.role === 'company';
    const isAdmin = user?.role === 'admin';
    const isAuthenticated = Boolean(user);
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<JobPosting> | null>(null);
    const [filters, setFilters] = useState({ title: '', location: '', company: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showApply, setShowApply] = useState(false);
    const [activeJob, setActiveJob] = useState<JobPosting | null>(null);
    const [application, setApplication] = useState({ ...emptyApplication });

    const fetchJobs = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: String(page),
                title: filters.title,
                location: filters.location,
                company: filters.company,
            });
            const response = await axios.get(`/api/v1/jobs?${params.toString()}`);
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
        fetchJobs();
    }, []);

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();
        fetchJobs();
    };

    const openApply = (job: JobPosting) => {
        setActiveJob(job);
        setApplication({ ...emptyApplication });
        setShowApply(true);
    };

    const handleApply = async (event: FormEvent) => {
        event.preventDefault();
        if (!activeJob) {
            return;
        }
        setError(null);
        try {
            await axios.post(`/api/v1/jobs/${activeJob.id}/applications`, application);
            setShowApply(false);
            setActiveJob(null);
        } catch (submitError) {
            setError('Unable to submit application.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Jobs" />

            <header className="border-b bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">Job Board</h1>
                        <p className="text-sm text-gray-500">
                            Search and apply for active openings.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {(isCompany || isAdmin) && (
                            <Link
                                href={route('companies.index')}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                            >
                                Company Portal
                            </Link>
                        )}
                        {isAuthenticated ? (
                            <>
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                                >
                                    Logout
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                                >
                                    Login
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSearch}
                    className="mb-6 grid gap-4 rounded-lg bg-white p-4 shadow-sm md:grid-cols-4"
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
                    <div className="flex items-end gap-2">
                        <PrimaryButton type="submit" className="w-full justify-center">
                            Search
                        </PrimaryButton>
                        <SecondaryButton
                            type="button"
                            className="w-full justify-center"
                            onClick={() => {
                                setFilters({ title: '', location: '', company: '' });
                                fetchJobs();
                            }}
                        >
                            Reset
                        </SecondaryButton>
                    </div>
                </form>

                {loading ? (
                    <p className="text-gray-500">Loading job postings...</p>
                ) : jobs.length === 0 ? (
                    <p className="text-gray-500">No job postings found.</p>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            {job.title}
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            {job.company?.name || 'Company'} • {job.location || 'Location TBD'}
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                        Active
                                    </span>
                                </div>
                                <p className="mt-3 text-sm text-gray-600">
                                    {job.description || 'No description provided.'}
                                </p>
                                {job.salary_range && (
                                    <p className="mt-2 text-sm text-gray-500">Salary: {job.salary_range}</p>
                                )}
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <Link
                                        href={route('jobs.show', job.id)}
                                        className="rounded-md bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
                                    >
                                        View Details
                                    </Link>
                                    <PrimaryButton type="button" onClick={() => openApply(job)}>
                                        Apply Now
                                    </PrimaryButton>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {pagination && pagination.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between text-sm text-gray-600">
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
            </main>

            <Modal show={showApply} onClose={() => setShowApply(false)} maxWidth="2xl">
                <form onSubmit={handleApply} className="space-y-4 p-6">
                    <h3 className="text-lg font-semibold text-gray-800">
                        Apply for {activeJob?.title}
                    </h3>

                    <div>
                        <InputLabel htmlFor="full_name" value="Full Name" />
                        <TextInput
                            id="full_name"
                            className="mt-1 block w-full"
                            value={application.full_name}
                            onChange={(event) =>
                                setApplication({ ...application, full_name: event.target.value })
                            }
                            required
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="email" value="Email" />
                        <TextInput
                            id="email"
                            type="email"
                            className="mt-1 block w-full"
                            value={application.email}
                            onChange={(event) =>
                                setApplication({ ...application, email: event.target.value })
                            }
                            required
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="cv_link" value="CV Link" />
                        <TextInput
                            id="cv_link"
                            type="url"
                            className="mt-1 block w-full"
                            value={application.cv_link}
                            onChange={(event) =>
                                setApplication({ ...application, cv_link: event.target.value })
                            }
                            required
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="cover_letter" value="Cover Letter" />
                        <textarea
                            id="cover_letter"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            rows={4}
                            value={application.cover_letter}
                            onChange={(event) =>
                                setApplication({ ...application, cover_letter: event.target.value })
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <SecondaryButton type="button" onClick={() => setShowApply(false)}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton type="submit">Submit Application</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
}