import { supabase } from '@/lib/supabaseClient'

type LeaderboardEntry = {
  nickname: string
  coin: number
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as LeaderboardEntry
    const { nickname, coin } = body

    if (!nickname || coin == null)
      return Response.json({ error: 'Missing fields' }, { status: 400 })

    // بررسی رکوردهای موجود با nickname
    const { data: existingUsers, error: fetchError } = await supabase
      .from('leaderboard')
      .select('id, coin')
      .eq('nickname', nickname)

    if (fetchError) throw fetchError

    if (!existingUsers || existingUsers.length === 0) {
      // رکورد جدید
      const { error: insertError } = await supabase
        .from('leaderboard')
        .insert([{ nickname, coin }])

      if (insertError) throw insertError

      return Response.json({ message: 'coin added successfully' })
    } else {
      // در صورت وجود چند رکورد هم فقط اولین رکورد را به‌روزرسانی می‌کنیم
      const existingUser = existingUsers[0]

      if (coin > existingUser.coin) {
        const { error: updateError } = await supabase
          .from('leaderboard')
          .update({ coin })
          .eq('id', existingUser.id)

        if (updateError) throw updateError

        return Response.json({ message: 'coin updated successfully' })
      } else {
        return Response.json({ message: 'coin not higher, no update made' })
      }
    }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}

export async function GET() {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*')
    .order('coin', { ascending: false })

  if (error) return Response.json({ error: error.message }, { status: 500 })

  return Response.json(data)
}
