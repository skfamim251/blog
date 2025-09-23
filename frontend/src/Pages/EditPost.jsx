import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BlogPost } from '@/entities/BlogPost'
import { User } from '@/entities/User'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import ReactQuill from 'react-quill'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', excerpt: '', featuredImage: '', tags: [], status: 'draft' })
  const [tagInput, setTagInput] = useState('')

  const load = useCallback(async () => {
    try {
      const u = await User.me()
      setUser(u)
      const p = await BlogPost.getById(id)
      // Authorize
      if (p.author_id !== u.id) {
        alert('You are not allowed to edit this post')
        navigate(-1)
        return
      }
      setForm({
        title: p.title || '',
        content: p.content || '',
        excerpt: p.excerpt || '',
        featuredImage: p.featured_image || '',
        tags: p.tags || [],
        status: p.status || 'draft'
      })
    } catch (e) {
      console.error(e)
      alert('Failed to load post')
      navigate(-1)
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { load() }, [load])

  const updateField = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const onSave = async () => {
    setSaving(true)
    try {
      await BlogPost.update(id, form)
      alert('Post updated')
      navigate(`/post?id=${id}`)
    } catch (e) {
      console.error(e)
      alert(e.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!confirm('Delete this post permanently?')) return
    try {
      await BlogPost.delete(id)
      alert('Post deleted')
      navigate('/')
    } catch (e) {
      console.error(e)
      alert(e.message || 'Failed to delete')
    }
  }

  if (loading) {
    return <div className="p-8">Loading…</div>
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Edit Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={e => updateField('title', e.target.value)} />
          </div>
          <div>
            <Label>Excerpt</Label>
            <Textarea value={form.excerpt} onChange={e => updateField('excerpt', e.target.value)} />
          </div>
          <div>
            <Label>Content</Label>
            <ReactQuill theme="snow" value={form.content} onChange={v => updateField('content', v)} className="min-h-64" />
          </div>
          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input value={tagInput} onChange={e => setTagInput(e.target.value)} placeholder="Add a tag" onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (tagInput.trim()) { updateField('tags', Array.from(new Set([...(form.tags||[]), tagInput.trim().toLowerCase()]))); setTagInput('') } } }} />
              <Button type="button" variant="outline" onClick={() => { if (tagInput.trim()) { updateField('tags', Array.from(new Set([...(form.tags||[]), tagInput.trim().toLowerCase()]))); setTagInput('') } }}>Add</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(form.tags||[]).map(t => (
                <span key={t} className="px-2 py-1 bg-teal-100 text-teal-800 rounded cursor-pointer" onClick={() => updateField('tags', (form.tags||[]).filter(x => x!==t))}>{t} ×</span>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={onSave} disabled={saving} className="bg-teal-600 hover:bg-teal-700">Save</Button>
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button variant="destructive" onClick={onDelete}>Delete</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
