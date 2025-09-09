import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { date } = params;

    if (!date) {
      return Response.json({ error: "Date parameter is required" }, { status: 400 });
    }

    // Get medications scheduled for the specified date
    const rows = await sql`
      SELECT 
        m.id as medication_id,
        m.medication_name as name,
        m.dosage,
        m.frequency,
        m.instructions,
        ms.id as schedule_id,
        ms.scheduled_time as time,
        ms.days_of_week,
        COALESCE(ml.id, NULL) as log_id,
        COALESCE(ml.status, 'pending') as status,
        ml.taken_at,
        p.notes as prescription_notes
      FROM medications m
      JOIN prescriptions p ON m.prescription_id = p.id
      JOIN medication_schedules ms ON m.id = ms.medication_id
      LEFT JOIN medication_logs ml ON m.id = ml.medication_id 
        AND DATE(ml.scheduled_time) = ${date}
        AND ms.scheduled_time = TIME(ml.scheduled_time)
      WHERE p.user_id = ${userId}
        AND p.status = 'active'
        AND ms.is_active = true
        AND ms.start_date <= ${date}
        AND (ms.end_date IS NULL OR ms.end_date >= ${date})
        AND (
          ms.days_of_week = 'daily' 
          OR ms.days_of_week LIKE '%' || EXTRACT(DOW FROM ${date}::date)::text || '%'
        )
      ORDER BY ms.scheduled_time ASC, m.medication_name ASC
    `;

    // Group medications by medication_id
    const medicationsMap = new Map();
    
    for (const row of rows) {
      const medicationId = row.medication_id;
      
      if (!medicationsMap.has(medicationId)) {
        medicationsMap.set(medicationId, {
          id: medicationId,
          name: row.name,
          dosage: row.dosage,
          frequency: row.frequency,
          instructions: row.instructions,
          notes: row.prescription_notes,
          schedules: []
        });
      }
      
      const medication = medicationsMap.get(medicationId);
      medication.schedules.push({
        id: row.schedule_id,
        time: row.time,
        status: row.status,
        logId: row.log_id,
        takenAt: row.taken_at
      });
    }

    const medications = Array.from(medicationsMap.values());

    return Response.json(medications);
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}