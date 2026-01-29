import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import axios from 'axios';
import { FormEventHandler, useEffect, useState } from 'react';

type Company = {
    id: number;
    name: string;
    location?: string | null;
};

type Props = PageProps & {
    companies?: Company[];
};

export default function CreateJobPosting({ auth, companies = [] }: Props) {
    const [availableCompanies, setAvailableCompanies] = useState<Company[]>(companies);
    const [loading, setLoading] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        company_id: '',
        title: '',
        location: '',
        description: '',
        salary_range: '',
        is_active: true,
        expires_at: '',
    });

    useEffect(() => {
        if (availableCompanies.length === 0) {
            fetchCompanies();
        }
    }, []);

    const fetchCompanies = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/v1/companies');
            setAvailableCompanies(response.data.data);
            if (response.data.data.length > 0) {
                setData('company_id', response.data.data[0].id.toString());
            }
        } catch (err) {
            console.error('Failed to load companies');
        } finally {
            setLoading(false);
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!data.company_id) {
            alert('Please select a company');
            return;
        }
        post(route('jobs.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Post New Job
                    </h2>
                    <Link
                        href={route('companies.index')}
                        className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            }
        >
            <Head title="Post Job" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <form onSubmit={submit} className="p-6">
                            <div className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="company_id" value="Select Company *" />
                                    <select
                                        id="company_id"
                                        value={data.company_id}
                                        onChange={(e) => setData('company_id', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                        disabled={loading}
                                    >
                                        <option value="">Choose a company...</option>
                                        {availableCompanies.map((company) => (
                                            <option key={company.id} value={company.id.toString()}>
                                                {company.name}
                                                {company.location ? ` (${company.location})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.company_id} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="title" value="Job Title *" />
                                    <TextInput
                                        id="title"
                                        type="text"
                                        name="title"
                                        value={data.title}
                                        className="mt-1 block w-full"
                                        isFocused={true}
                                        onChange={(e) => setData('title', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.title} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="location" value="Location" />
                                    <TextInput
                                        id="location"
                                        type="text"
                                        name="location"
                                        value={data.location}
                                        className="mt-1 block w-full"
                                        onChange={(e) => setData('location', e.target.value)}
                                    />
                                    <InputError message={errors.location} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="description" value="Job Description" />
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={data.description}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        rows={6}
                                        onChange={(e) => setData('description', e.target.value)}
                                    />
                                    <InputError message={errors.description} className="mt-2" />
                                    <p className="mt-1 text-sm text-gray-500">
                                        Detailed description of the job role and responsibilities
                                    </p>
                                </div>

                                <div>
                                    <InputLabel htmlFor="salary_range" value="Salary Range" />
                                    <TextInput
                                        id="salary_range"
                                        type="text"
                                        name="salary_range"
                                        value={data.salary_range}
                                        className="mt-1 block w-full"
                                        placeholder="e.g., $50,000 - $70,000"
                                        onChange={(e) => setData('salary_range', e.target.value)}
                                    />
                                    <InputError message={errors.salary_range} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="expires_at" value="Expires At" />
                                    <TextInput
                                        id="expires_at"
                                        type="date"
                                        name="expires_at"
                                        value={data.expires_at}
                                        className="mt-1 block w-full"
                                        onChange={(e) => setData('expires_at', e.target.value)}
                                    />
                                    <InputError message={errors.expires_at} className="mt-2" />
                                    <p className="mt-1 text-sm text-gray-500">
                                        When the job posting will expire (optional)
                                    </p>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        id="is_active"
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                    />
                                    <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                                        Publish immediately (Active)
                                    </label>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-end gap-4">
                                <Link
                                    href={route('companies.index')}
                                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                >
                                    Cancel
                                </Link>
                                <PrimaryButton disabled={processing || loading}>
                                    Post Job
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
