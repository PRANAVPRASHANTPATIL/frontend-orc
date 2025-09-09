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

    // Get total active medications
    const totalMedicationsResult = await sql`
      SELECT COUNT(DISTINCT m.id) as total
      FROM medications m
      JOIN prescriptions p ON m.prescription_id = p.id
      JOIN medication_schedules ms ON m.id = ms.medication_id
      WHERE p.user_id = ${userId}
        AND p.status = 'active'
        AND ms.is_active = true
        AND ms.start_date <= ${today}
        AND (ms.end_date IS NULL OR ms.end_date >= ${today})
    `;

    // Get today's pending medications
    const todaysPendingResult = await sql`
      SELECT COUNT(DISTINCT m.id) as pending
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
        AND (ml.status IS NULL OR ml.status = 'pending')
    `;

    // Calculate compliance rate (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

    const complianceResult = await sql`
      SELECT 
        COUNT(CASE WHEN ml.status = 'taken' THEN 1 END) as taken,
        COUNT(*) as total
      FROM medication_logs ml
      JOIN medications m ON ml.medication_id = m.id
      JOIN prescriptions p ON m.prescription_id = p.id
      WHERE p.user_id = ${userId}
        AND DATE(ml.scheduled_time) >= ${sevenDaysAgoStr}
        AND DATE(ml.scheduled_time) <= ${today}
    `;

    const totalMedications = totalMedicationsResult[0]?.total || 0;
    const todaysPending = todaysPendingResult[0]?.pending || 0;
    
    let complianceRate = 0;
    if (complianceResult[0]?.total > 0) {
      complianceRate = Math.round((complianceResult[0].taken / complianceResult[0].total) * 100);
    }

    const stats = {
      totalMedications: parseInt(totalMedications),
      todaysPending: parseInt(todaysPending),
      complianceRate: complianceRate
    };

    return Response.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}