import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SecondaryButton from '@/Components/SecondaryButton';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';

type JobPosting = {
    id: number;
    title: string;
};

type JobApplication = {
    id: number;
    full_name: string;
    email: string;
    cv_link: string;
    cover_letter?: string | null;
    created_at: string;
};

type PagePropsWithJobId = PageProps & {
    jobId: number;
};

type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

export default function JobApplicationsIndex() {
    const { jobId } = usePage<PagePropsWithJobId>().props;
    const [job, setJob] = useState<JobPosting | null>(null);
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<JobApplication> | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchJob = async () => {
        try {
            const response = await axios.get(`/api/v1/jobs/${jobId}`);
            setJob(response.data.data as JobPosting);
        } catch (fetchError) {
            setError('Failed to load job details.');
        }
    };

    const fetchApplications = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/v1/jobs/${jobId}/applications?page=${page}`);
            const data = response.data.data as PaginatedResponse<JobApplication>;
            setApplications(data.data);
            setPagination(data);
        } catch (fetchError) {
            setError('Failed to load applications.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJob();
        fetchApplications();
    }, [jobId]);

    const handleDelete = async (application: JobApplication) => {
        if (!window.confirm(`Delete application from ${application.full_name}?`)) {
            return;
        }

        setError(null);
        try {
            await axios.delete(`/api/v1/applications/${application.id}`);
            fetchApplications(pagination?.current_page ?? 1);
        } catch (deleteError) {
            setError('Unable to delete application.');
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Applications {job ? `for ${job.title}` : ''}
                    </h2>
                    <Link
                        href={route('jobs.show', jobId)}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                    >
                        Back to Job
                    </Link>
                </div>
            }
        >
            <Head title="Job Applications" />

            <div className="py-10">
                <div className="mx-auto max-w-6xl space-y-6 sm:px-6 lg:px-8">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {loading ? (
                                <p className="text-gray-500">Loading applications...</p>
                            ) : applications.length === 0 ? (
                                <p className="text-gray-500">No applications yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {applications.map((application) => (
                                        <div
                                            key={application.id}
                                            className="rounded-lg border border-gray-200 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {application.full_name}
                                                    </h3>
                                                    <p className="text-sm text-gray-500">{application.email}</p>
                                                    <a
                                                        href={application.cv_link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-2 inline-block text-sm font-medium text-indigo-600"
                                                    >
                                                        View CV
                                                    </a>
                                                    {application.cover_letter && (
                                                        <p className="mt-3 text-sm text-gray-600">
                                                            {application.cover_letter}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex flex-col items-end gap-2">
                                                    <span className="text-xs text-gray-500">
                                                        Submitted {new Date(application.created_at).toLocaleDateString()}
                                                    </span>
                                                    <SecondaryButton
                                                        onClick={() => handleDelete(application)}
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
                                    onClick={() => fetchApplications(pagination.current_page - 1)}
                                    disabled={pagination.current_page <= 1}
                                >
                                    Previous
                                </SecondaryButton>
                                <SecondaryButton
                                    onClick={() => fetchApplications(pagination.current_page + 1)}
                                    disabled={pagination.current_page >= pagination.last_page}
                                >
                                    Next
                                </SecondaryButton>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}