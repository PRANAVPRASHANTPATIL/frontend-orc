import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const today = new Date().toISOString().split('T')[0];

    // Get today's scheduled medications
    const rows = await sql`
      SELECT 
        m.id,
        m.medication_name as name,
        m.dosage,
        m.instructions,
        ms.scheduled_time as time,
        COALESCE(ml.status, 'pending') as status,
        ml.taken_at
      FROM medications m
      JOIN prescriptions p ON m.prescription_id = p.id
      JOIN medication_schedules ms ON m.id = ms.medication_id
      LEFT JOIN medication_logs ml ON m.id = ml.medication_id 
        AND DATE(ml.scheduled_time) = ${today}
      WHERE p.user_id = ${userId}
        AND p.status = 'active'
        AND ms.is_active = true
        AND ms.start_date <= ${today}
        AND (ms.end_date IS NULL OR ms.end_date >= ${today})
        AND (
          ms.days_of_week = 'daily' 
          OR ms.days_of_week LIKE '%' || EXTRACT(DOW FROM CURRENT_DATE)::text || '%'
        )
      ORDER BY ms.scheduled_time ASC
    `;

    // Format the time and add status information
    const medications = rows.map(med => ({
      id: med.id,
      name: med.name,
      dosage: med.dosage,
      instructions: med.instructions,
      time: med.time,
      status: med.status,
      taken_at: med.taken_at
    }));

    return Response.json(medications);
  } catch (error) {
    console.error('Error fetching today\'s medications:', error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}