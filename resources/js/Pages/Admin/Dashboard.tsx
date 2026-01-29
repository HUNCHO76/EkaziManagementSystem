import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';

type Summary = {
    companies: number;
    jobs: number;
    active_jobs: number;
    inactive_jobs: number;
    applications: number;
};

export default function AdminDashboard() {
    const [summary, setSummary] = useState<Summary | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchSummary = async () => {
        setError(null);
        try {
            const response = await axios.get('/api/v1/admin/summary');
            setSummary(response.data.data as Summary);
        } catch (fetchError) {
            setError('Failed to load admin summary.');
        }
    };

    useEffect(() => {
        fetchSummary();
    }, []);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Admin Dashboard
                    </h2>
                    <div className="flex gap-2">
                        <Link
                            href={route('admin.companies')}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                        >
                            Manage Companies
                        </Link>
                        <Link
                            href={route('admin.jobs')}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                        >
                            Manage Jobs
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Admin Dashboard" />

            <div className="py-10">
                <div className="mx-auto max-w-6xl space-y-6 sm:px-6 lg:px-8">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-500">Companies</p>
                            <p className="mt-2 text-3xl font-semibold text-gray-900">
                                {summary?.companies ?? '—'}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-500">Total Jobs</p>
                            <p className="mt-2 text-3xl font-semibold text-gray-900">
                                {summary?.jobs ?? '—'}
                            </p>
                            <p className="mt-2 text-xs text-gray-500">
                                Active: {summary?.active_jobs ?? '—'} • Inactive: {summary?.inactive_jobs ?? '—'}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-500">Applications</p>
                            <p className="mt-2 text-3xl font-semibold text-gray-900">
                                {summary?.applications ?? '—'}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <Link
                            href={route('admin.companies')}
                            className="rounded-lg border border-gray-200 bg-white p-5 text-sm font-medium text-gray-700 hover:border-indigo-400"
                        >
                            Manage companies and their profiles
                        </Link>
                        <Link
                            href={route('admin.applications')}
                            className="rounded-lg border border-gray-200 bg-white p-5 text-sm font-medium text-gray-700 hover:border-indigo-400"
                        >
                            Review all job applications
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}