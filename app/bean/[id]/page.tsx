'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Camera, Save, StickyNote } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function BeanDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    roaster: '',
    origin: '',
    process: '',
    roast_level: '',
    roast_date: '',
    flavor_tags: '',
    notes: '',
    image_url: '',
  });

  const fetchBean = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('coffee_beans')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          name: data.name || '',
          roaster: data.roaster || '',
          origin: data.origin || '',
          process: data.process || '',
          roast_level: data.roast_level || '',
          roast_date: data.roast_date || '',
          flavor_tags: data.flavor_tags || '',
          notes: data.notes || '',
          image_url: data.image_url || '',
        });
        if (data.image_url) {
          setImagePreview(data.image_url);
        }
      }
    } catch (error) {
      console.error('Error fetching bean:', error);
      alert('加载失败');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchBean();
    }
  }, [id, fetchBean]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.image_url;

    try {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `bean-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('bean-images')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('bean-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('图片上传失败');
      return formData.image_url;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Upload image first if exists
      let finalImageUrl: string | null = formData.image_url;
      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          finalImageUrl = uploadedUrl;
        }
      }

      const { error } = await supabase
        .from('coffee_beans')
        .update({
          name: formData.name,
          roaster: formData.roaster || null,
          origin: formData.origin || null,
          process: formData.process || null,
          roast_level: formData.roast_level || null,
          roast_date: formData.roast_date || null,
          flavor_tags: formData.flavor_tags || null,
          notes: formData.notes || null,
          image_url: finalImageUrl,
        })
        .eq('id', id);

      if (error) throw error;

      router.push('/');
    } catch (error) {
      console.error('Error updating bean:', error);
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确定要删除这条记录吗？')) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from('coffee_beans')
        .delete()
        .eq('id', id);

      if (error) throw error;

      router.push('/');
    } catch (error) {
      console.error('Error deleting bean:', error);
      alert('删除失败，请重试');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-zinc-500 text-sm">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-4 border-b border-zinc-100 bg-white sticky top-0 z-10">
        <div className="flex items-center">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="ml-2 font-medium text-sm text-zinc-900">咖啡豆详情</span>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-3 py-1.5 bg-red-500 hover:bg-red-600 disabled:bg-zinc-400 text-white rounded-lg text-xs font-medium transition-colors"
        >
          {deleting ? '删除中...' : '删除'}
        </button>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pb-24">
        {/* Image Upload */}
        <div className="w-full h-[200px] bg-zinc-50 flex flex-col items-center justify-center border-b border-zinc-100 cursor-pointer group relative overflow-hidden">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            id="image-upload"
          />
          <label htmlFor="image-upload" className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
            {imagePreview ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover absolute inset-0"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageFile(null);
                    setImagePreview(null);
                    setFormData({ ...formData, image_url: '' });
                  }}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 z-10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center text-zinc-400 group-hover:text-zinc-600 transition-colors z-10">
                <Camera className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">点击上传封面</span>
              </div>
            )}
          </label>
        </div>

        {/* Form Fields */}
        <div className="p-5 space-y-5">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">名称</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full text-base font-semibold text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
              placeholder="例如：Supreme"
            />
          </div>

          {/* Roaster & Origin */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">品牌</label>
              <input
                type="text"
                value={formData.roaster}
                onChange={(e) => setFormData({ ...formData, roaster: e.target.value })}
                className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
                placeholder="品牌名称"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">产地</label>
              <input
                type="text"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
                placeholder="国家/地区"
              />
            </div>
          </div>

          {/* Process & Roast Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">处理法</label>
              <input
                type="text"
                value={formData.process}
                onChange={(e) => setFormData({ ...formData, process: e.target.value })}
                className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
                placeholder="水洗、日晒..."
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">烘焙日期</label>
              <input
                type="date"
                value={formData.roast_date}
                onChange={(e) => setFormData({ ...formData, roast_date: e.target.value })}
                className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent text-zinc-500"
              />
            </div>
          </div>

          {/* Roast Level */}
          {formData.roast_level && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">烘焙度</label>
              <input
                type="text"
                value={formData.roast_level}
                onChange={(e) => setFormData({ ...formData, roast_level: e.target.value })}
                className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
                placeholder="浅烘、中烘..."
              />
            </div>
          )}

          {/* Flavor Tags */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">风味标签</label>
            <input
              type="text"
              value={formData.flavor_tags}
              onChange={(e) => setFormData({ ...formData, flavor_tags: e.target.value })}
              className="w-full text-sm text-zinc-900 border-b border-zinc-200 py-1 focus:outline-none focus:border-zinc-900 bg-transparent placeholder-zinc-300"
              placeholder="巧克力、柑橘..."
            />
          </div>

          {/* Notes */}
          <div className="space-y-1 pt-2">
            <div className="flex items-center gap-2 mb-1">
              <StickyNote className="w-3.5 h-3.5 text-amber-500" />
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">冲泡笔记</label>
            </div>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              className="w-full h-24 text-sm text-zinc-900 bg-zinc-50 rounded-lg p-3 border border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-300 resize-none placeholder-zinc-300 leading-relaxed"
              placeholder="研磨度建议、冲煮配方..."
            />
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="absolute bottom-0 w-full p-4 bg-white border-t border-zinc-100 pb-8 sm:pb-4">
          <button
            type="submit"
            disabled={saving}
            className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-400 text-white font-medium text-sm rounded-lg shadow-sm transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '保存到库'}
          </button>
        </div>
      </form>
    </div>
  );
}

