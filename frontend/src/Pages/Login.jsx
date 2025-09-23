import React, { useState } from 'react'
import { User } from '@/entities/User'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function Login() {
	const [mode, setMode] = useState('login')
	const [email, setEmail] = useState('demo@example.com')
	const [password, setPassword] = useState('password123')
	const [name, setName] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setLoading(true)
		try {
			if (mode === 'login') {
				await User.login(email, password)
			} else {
				await User.register(name || email.split('@')[0], email, password)
			}
			const url = new URL(window.location.href)
			const redirect = url.searchParams.get('redirect') || '/'
			window.location.href = redirect
		} catch (err) {
			setError(err.message || 'Authentication failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<Card className="border-0 shadow-sm">
				<CardContent className="p-8">
					<h1 className="text-2xl font-bold mb-6 text-center">
						{mode === 'login' ? 'Sign in to BlogSpace' : 'Create your account'}
					</h1>

					<form onSubmit={handleSubmit} className="space-y-4">
						{mode === 'register' && (
							<div>
								<label className="block text-sm font-medium mb-1">Name</label>
								<Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
							</div>
						)}
						<div>
							<label className="block text-sm font-medium mb-1">Email</label>
							<Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
						</div>
						<div>
							<label className="block text-sm font-medium mb-1">Password</label>
							<Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
						</div>

						{error && <div className="text-red-600 text-sm">{error}</div>}

						<Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700" disabled={loading}>
							{loading ? 'Please wait…' : (mode === 'login' ? 'Sign In' : 'Create Account')}
						</Button>
					</form>

					<div className="text-center text-sm text-gray-600 mt-4">
						{mode === 'login' ? (
							<button className="underline" onClick={() => setMode('register')}>Need an account? Register</button>
						) : (
							<button className="underline" onClick={() => setMode('login')}>Have an account? Sign in</button>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
