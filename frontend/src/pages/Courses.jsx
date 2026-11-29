import React from 'react';

const courses = [
  { code: 'CS301', title: 'Data Structures & Algorithms', instructor: 'Dr. Rao', students: 110, avgScore: '84%' },
  { code: 'CS302', title: 'Database Management Systems', instructor: 'Prof. Anjali', students: 95, avgScore: '79%' },
  { code: 'CS303', title: 'Computer Networks', instructor: 'Dr. Patel', students: 88, avgScore: '76%' },
  { code: 'CS304', title: 'Full Stack Web Development', instructor: 'Prof. Sharma', students: 120, avgScore: '92%' }
];

export default function Courses() {
  return (
    <main style={{ flex: 1, padding: '30px', backgroundColor: '#f8fafc' }}>
      <h2 style={{ margin: '0 0 6px', color: '#0f172a' }}>Active Courses</h2>
      <p style={{ margin: '0 0 24px', color: '#64748b' }}>Curriculum and subject-wise aggregate performances</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {courses.map((course) => (
          <div key={course.code} style={styles.card}>
            <span style={styles.badge}>{course.code}</span>
            <h3 style={{ margin: '12px 0 6px', color: '#1e293b' }}>{course.title}</h3>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '0.9rem' }}>Instructor: {course.instructor}</p>
            <div style={styles.footer}>
              <span>👥 {course.students} Students</span>
              <strong style={{ color: '#16a34a' }}>Avg: {course.avgScore}</strong>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

const styles = {
  card: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  badge: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' },
  footer: { display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '12px', fontSize: '0.85rem' }
};