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
    location?: string | null;
    description?: string | null;
    contact_email?: string | null;
    contact_phone?: string | null;
    website?: string | null;
};

type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

const emptyForm = {
    name: '',
    location: '',
    description: '',
    contact_email: '',
    contact_phone: '',
    website: '',
};

export default function AdminCompanies() {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [pagination, setPagination] = useState<PaginatedResponse<Company> | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Company | null>(null);
    const [form, setForm] = useState({ ...emptyForm });

    const fetchCompanies = async (page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/v1/companies?page=${page}`);
            const data = response.data.data as PaginatedResponse<Company>;
            setCompanies(data.data);
            setPagination(data);
        } catch (fetchError) {
            setError('Failed to load companies.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm({ ...emptyForm });
        setShowForm(true);
    };

    const openEdit = (company: Company) => {
        setEditing(company);
        setForm({
            name: company.name ?? '',
            location: company.location ?? '',
            description: company.description ?? '',
            contact_email: company.contact_email ?? '',
            contact_phone: company.contact_phone ?? '',
            website: company.website ?? '',
        });
        setShowForm(true);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        try {
            if (editing) {
                await axios.put(`/api/v1/companies/${editing.id}`, form);
            } else {
                await axios.post('/api/v1/companies', form);
            }
            setShowForm(false);
            setEditing(null);
            setForm({ ...emptyForm });
            fetchCompanies(pagination?.current_page ?? 1);
        } catch (submitError) {
            setError('Unable to save company.');
        }
    };

    const handleDelete = async (company: Company) => {
        if (!window.confirm(`Delete ${company.name}?`)) {
            return;
        }

        setError(null);
        try {
            await axios.delete(`/api/v1/companies/${company.id}`);
            fetchCompanies(pagination?.current_page ?? 1);
        } catch (deleteError) {
            setError('Unable to delete company.');
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Admin • Companies
                    </h2>
                    <div className="flex gap-2">
                        <PrimaryButton onClick={openCreate}>Add Company</PrimaryButton>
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
            <Head title="Admin Companies" />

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
                                <p className="text-gray-500">Loading companies...</p>
                            ) : companies.length === 0 ? (
                                <p className="text-gray-500">No companies found.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Company
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Location
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {companies.map((company) => (
                                                <tr key={company.id}>
                                                    <td className="px-4 py-3">
                                                        <div className="font-semibold text-gray-900">
                                                            {company.name}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {company.contact_email || 'No email'}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        {company.location || '—'}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-sm">
                                                        <div className="flex justify-end gap-2">
                                                            <SecondaryButton onClick={() => openEdit(company)}>
                                                                Edit
                                                            </SecondaryButton>
                                                            <SecondaryButton
                                                                onClick={() => handleDelete(company)}
                                                                className="text-red-600"
                                                            >
                                                                Delete
                                                            </SecondaryButton>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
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
                                    onClick={() => fetchCompanies(pagination.current_page - 1)}
                                    disabled={pagination.current_page <= 1}
                                >
                                    Previous
                                </SecondaryButton>
                                <SecondaryButton
                                    onClick={() => fetchCompanies(pagination.current_page + 1)}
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
                        {editing ? 'Edit Company' : 'Create Company'}
                    </h3>

                    <div>
                        <InputLabel htmlFor="name" value="Company Name" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={form.name}
                            onChange={(event) => setForm({ ...form, name: event.target.value })}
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
                        <InputLabel htmlFor="contact_email" value="Contact Email" />
                        <TextInput
                            id="contact_email"
                            type="email"
                            className="mt-1 block w-full"
                            value={form.contact_email}
                            onChange={(event) => setForm({ ...form, contact_email: event.target.value })}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="contact_phone" value="Contact Phone" />
                        <TextInput
                            id="contact_phone"
                            className="mt-1 block w-full"
                            value={form.contact_phone}
                            onChange={(event) => setForm({ ...form, contact_phone: event.target.value })}
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="website" value="Website" />
                        <TextInput
                            id="website"
                            type="url"
                            className="mt-1 block w-full"
                            value={form.website}
                            onChange={(event) => setForm({ ...form, website: event.target.value })}
                        />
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
                            {editing ? 'Update Company' : 'Create Company'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}