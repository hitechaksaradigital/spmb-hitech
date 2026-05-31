import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { CalonSiswa, Dokumen } from '../types'

export function useCalonSiswa(userId?: string) {
  const [data, setData] = useState<CalonSiswa | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    supabase
      .from('calon_siswa')
      .select(`
        *,
        dokumen (*)
      `)
      .eq('user_id', userId)
      .single()
      .then(({ data, error }) => {
        if (error && error.code === 'PGRST116') {
          supabase.from('calon_siswa').insert({ user_id: userId }).then(({ data: newData }) => {
            setData(newData as CalonSiswa)
          })
        } else {
          setData(data as CalonSiswa)
        }
        setLoading(false)
      })
  }, [userId])

  const updateForm = async (updates: Partial<CalonSiswa>) => {
    if (!userId) return
    await supabase.from('calon_siswa').update(updates).eq('user_id', userId)
  }

  const uploadDocument = async (userId: string, docType: string, file: File) => {
    const { data: siswaData } = await supabase.from('calon_siswa').select('id').eq('user_id', userId).single()
    if (!siswaData) return
    
    const fileName = `${siswaData.id}/${docType}_${Date.now()}.${file.name.split('.').pop()}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('dokumen')
      .upload(fileName, file)

    if (uploadData && !uploadError) {
      const { data: urlData } = supabase.storage.from('dokumen').getPublicUrl(fileName)
      
      await supabase.from('dokumen').upsert({
        calon_siswa_id: siswaData.id,
        nama: docType,
        status: 'diperiksa',
        url: urlData.publicUrl,
      })
    }
  }

  return { data, loading, updateForm, uploadDocument }
}

export function useAllCalonSiswa() {
  const [data, setData] = useState<CalonSiswa[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()

    const channel = supabase
      .channel('calon-siswa-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calon_siswa' }, () => {
        loadData()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const loadData = async () => {
    supabase
      .from('calon_siswa')
      .select(`*, dokumen (*)`)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setData(data as CalonSiswa[] || [])
        setLoading(false)
      })
  }

  const approveDocument = async (siswaId: string) => {
    await supabase
      .from('calon_siswa')
      .update({ status: 'terverifikasi' })
      .eq('id', siswaId)
  }

  const rejectDocument = async (siswaId: string, reason: string) => {
    await supabase
      .from('calon_siswa')
      .update({ status: 'revisi' })
      .eq('id', siswaId)
  }

  return { data, loading, approveDocument, rejectDocument, refetch: loadData }
}