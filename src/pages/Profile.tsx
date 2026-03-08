import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function Profile() {
    const { user, signOut } = useAuth();

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Settings & Profile</h1>
            <Card className="border-none shadow-sm">
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Name</p>
                        <p className="text-lg text-gray-900 font-medium">
                            {user?.user_metadata?.full_name || 'Rider'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                        <p className="text-lg text-gray-900 bg-gray-50 rounded-lg p-3 inline-block">
                            {user?.email}
                        </p>
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                        <Button
                            variant="outline"
                            onClick={() => signOut()}
                            className="w-full sm:w-auto text-red-600 border-red-200 hover:bg-red-50"
                        >
                            Sign Out
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
