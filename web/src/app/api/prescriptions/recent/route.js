import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get recent prescriptions with medication count
    const rows = await sql`
      SELECT 
        p.id,
        p.doctor_name,
        p.uploaded_at,
        p.status,
        p.notes,
        COUNT(m.id) as medication_count
      FROM prescriptions p
      LEFT JOIN medications m ON p.id = m.prescription_id
      WHERE p.user_id = ${userId}
      GROUP BY p.id, p.doctor_name, p.uploaded_at, p.status, p.notes
      ORDER BY p.uploaded_at DESC
      LIMIT 10
    `;

    // Format the data
    const prescriptions = rows.map(prescription => ({
      id: prescription.id,
      doctor_name: prescription.doctor_name,
      uploaded_at: new Date(prescription.uploaded_at).toLocaleDateString(),
      status: prescription.status,
      notes: prescription.notes,
      medication_count: prescription.medication_count
    }));

    return Response.json(prescriptions);
  } catch (error) {
    console.error('Error fetching recent prescriptions:', error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}