import InputLabel from '@/Components/InputLabel';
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
    company?: Company;
};

type JobPageProps = PageProps<{ jobId: number }>;

const emptyApplication = {
    full_name: '',
    email: '',
    cv_link: '',
    cover_letter: '',
};

export default function JobShow() {
    const { jobId, auth } = usePage<JobPageProps>().props;
    const [job, setJob] = useState<JobPosting | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [application, setApplication] = useState({ ...emptyApplication });

    const fetchJob = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/v1/jobs/${jobId}`);
            setJob(response.data.data as JobPosting);
        } catch (fetchError) {
            setError('Failed to load job details.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJob();
    }, [jobId]);

    const handleApply = async (event: FormEvent) => {
        event.preventDefault();
        if (!job) {
            return;
        }
        setError(null);
        try {
            await axios.post(`/api/v1/jobs/${job.id}/applications`, application);
            setApplication({ ...emptyApplication });
            setError(null);
        } catch (submitError) {
            setError('Unable to submit application.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Job Details" />

            <header className="border-b bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">Job Details</h1>
                        <p className="text-sm text-gray-500">
                            Detailed view of the selected job posting.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link
                            href={route('jobs.index')}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                        >
                            Back to Jobs
                        </Link>
                        {auth?.user && job?.id && (
                            <Link
                                href={route('jobs.applications', job.id)}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                            >
                                View Applications
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-gray-500">Loading job details...</p>
                ) : job ? (
                    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <h2 className="text-2xl font-semibold text-gray-900">{job.title}</h2>
                            <p className="mt-2 text-sm text-gray-500">
                                {job.company?.name || 'Company'} • {job.location || 'Location TBD'}
                            </p>
                            <p className="mt-4 text-gray-700">
                                {job.description || 'No description available.'}
                            </p>
                            {job.salary_range && (
                                <p className="mt-4 text-sm text-gray-500">Salary: {job.salary_range}</p>
                            )}
                            <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500">
                                <span>Status: {job.is_active ? 'Active' : 'Inactive'}</span>
                                {job.expires_at && (
                                    <span>Expires: {job.expires_at.slice(0, 10)}</span>
                                )}
                            </div>
                        </div>

                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-800">Apply Now</h3>
                            <form onSubmit={handleApply} className="mt-4 space-y-3">
                                <div>
                                    <InputLabel htmlFor="full_name" value="Full Name" />
                                    <TextInput
                                        id="full_name"
                                        className="mt-1 block w-full"
                                        value={application.full_name}
                                        onChange={(event) =>
                                            setApplication({
                                                ...application,
                                                full_name: event.target.value,
                                            })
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
                                            setApplication({
                                                ...application,
                                                email: event.target.value,
                                            })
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
                                            setApplication({
                                                ...application,
                                                cv_link: event.target.value,
                                            })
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
                                            setApplication({
                                                ...application,
                                                cover_letter: event.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <SecondaryButton type="button" onClick={() => setApplication({ ...emptyApplication })}>
                                        Clear
                                    </SecondaryButton>
                                    <PrimaryButton type="submit">Submit</PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-500">Job not found.</p>
                )}
            </main>
        </div>
    );
}