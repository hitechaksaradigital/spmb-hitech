import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Jurusan, TimelineItem, FAQItem, Gelombang, Transaksi } from '../types'

export function useJurusan() {
  const [data, setData] = useState<Jurusan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('jurusan')
      .select('*')
      .order('nama')
      .then(({ data }) => {
        setData(data || [])
        setLoading(false)
      })

    const channel = supabase
      .channel('jurusan-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jurusan' }, (_payload) => {
        supabase
          .from('jurusan')
          .select('*')
          .order('nama')
          .then(({ data }) => setData(data || []))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return { data, loading }
}

export function useTimeline() {
  const [data, setData] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('timeline')
      .select('*')
      .order('created_at')
      .then(({ data }) => {
        setData(data || [])
        setLoading(false)
      })
  }, [])

  return { data, loading }
}

export function useFAQ() {
  const [data, setData] = useState<FAQItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('faq')
      .select('*')
      .order('id')
      .then(({ data }) => {
        setData(data || [])
        setLoading(false)
      })
  }, [])

  return { data, loading }
}

export function useGelombang() {
  const [data, setData] = useState<Gelombang[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('gelombang')
      .select('*')
      .order('id')
      .then(({ data }) => {
        setData(data || [])
        setLoading(false)
      })

    const channel = supabase
      .channel('gelombang-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gelombang' }, () => {
        supabase
          .from('gelombang')
          .select('*')
          .order('id')
          .then(({ data }) => setData(data || []))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const updateStatus = async (id: number, status: 'aktif' | 'nonaktif' | 'selesai') => {
    await supabase.from('gelombang').update({ status }).eq('id', id)
  }

  const updateKuota = async (id: string, kuota: number) => {
    await supabase.from('jurusan').update({ kuota }).eq('id', id)
  }

  return { data, loading, updateStatus, updateKuota }
}

export function useTransaksi() {
  const [data, setLoading] = useState<Transaksi[]>([])
  const [loading, setLoadingState] = useState(true)

  useEffect(() => {
    loadData()

    const channel = supabase
      .channel('transaksi-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transaksi' }, () => {
        loadData()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const loadData = async () => {
    supabase
      .from('transaksi')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setData(data || [])
        setLoadingState(false)
      })
  }

  return { data, loading }
}