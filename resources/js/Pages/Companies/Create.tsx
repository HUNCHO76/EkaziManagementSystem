import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function CreateCompany({ auth }: PageProps) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        location: '',
        description: '',
        contact_email: '',
        contact_phone: '',
        website: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('companies.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Create New Company
                    </h2>
                    <Link
                        href={route('companies.index')}
                        className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
                    >
                        Back to Companies
                    </Link>
                </div>
            }
        >
            <Head title="Create Company" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <form onSubmit={submit} className="p-6">
                            <div className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="name" value="Company Name *" />
                                    <TextInput
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        className="mt-1 block w-full"
                                        autoComplete="organization"
                                        isFocused={true}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="location" value="Location" />
                                    <TextInput
                                        id="location"
                                        type="text"
                                        name="location"
                                        value={data.location}
                                        className="mt-1 block w-full"
                                        autoComplete="address-level2"
                                        onChange={(e) => setData('location', e.target.value)}
                                    />
                                    <InputError message={errors.location} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="description" value="Description" />
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={data.description}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        rows={4}
                                        onChange={(e) => setData('description', e.target.value)}
                                    />
                                    <InputError message={errors.description} className="mt-2" />
                                    <p className="mt-1 text-sm text-gray-500">
                                        Brief description of your company
                                    </p>
                                </div>

                                <div>
                                    <InputLabel htmlFor="contact_email" value="Contact Email" />
                                    <TextInput
                                        id="contact_email"
                                        type="email"
                                        name="contact_email"
                                        value={data.contact_email}
                                        className="mt-1 block w-full"
                                        autoComplete="email"
                                        onChange={(e) => setData('contact_email', e.target.value)}
                                    />
                                    <InputError message={errors.contact_email} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="contact_phone" value="Contact Phone" />
                                    <TextInput
                                        id="contact_phone"
                                        type="tel"
                                        name="contact_phone"
                                        value={data.contact_phone}
                                        className="mt-1 block w-full"
                                        autoComplete="tel"
                                        onChange={(e) => setData('contact_phone', e.target.value)}
                                    />
                                    <InputError message={errors.contact_phone} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="website" value="Website" />
                                    <TextInput
                                        id="website"
                                        type="url"
                                        name="website"
                                        value={data.website}
                                        className="mt-1 block w-full"
                                        autoComplete="url"
                                        placeholder="https://example.com"
                                        onChange={(e) => setData('website', e.target.value)}
                                    />
                                    <InputError message={errors.website} className="mt-2" />
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-end gap-4">
                                <Link
                                    href={route('companies.index')}
                                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                >
                                    Cancel
                                </Link>
                                <PrimaryButton disabled={processing}>
                                    Create Company
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
