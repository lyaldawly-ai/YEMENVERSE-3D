import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Flag,
  Landmark as LandmarkIcon,
  Plus,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../../api/client';
import {
  AuditLogItem,
  CATEGORY_LABELS,
  Governorate,
  Landmark,
  LandmarkCategory,
  ROLE_LABELS,
  ReportItem,
  STATUS_LABELS,
  User,
  UserRole,
} from '../../types';
import { useAuth } from '../../context/AuthContext';

type TabKey = 'overview' | 'landmarks' | 'content' | 'reviews' | 'reports' | 'users' | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState<TabKey>('overview');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<any>(null);
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [pendingLandmarks, setPendingLandmarks] = useState<Landmark[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  // Create Landmark form state
  const [newLm, setNewLm] = useState({
    slug: '',
    nameAr: '',
    governorateId: '',
    category: 'HERITAGE_HOUSE' as LandmarkCategory,
    district: '',
    summary: '',
    description: '',
    locationDescription: '',
    historicalPeriod: '',
  });

  // Review reason state
  const [reviewReason, setReviewReason] = useState('');

  // Content management sub-forms state (Governorates, Facts, Media, Hotspots)
  const [newGov, setNewGov] = useState({ slug: '', nameAr: '', nameEn: '', description: '', imageUrl: '' });
  const [newFact, setNewFact] = useState({ landmarkId: '', title: '', content: '', approximateDate: '', sourceName: '', sourceUrl: '', isVerified: true });
  const [newMedia, setNewMedia] = useState({ landmarkId: '', type: 'IMAGE', title: '', fileUrl: '', license: '', authorCredit: '', description: '', isAuthorized: false });
  const [newHotspot, setNewHotspot] = useState({ landmarkId: '', title: '', description: '', sourceName: '', posX: 0, posY: 1.5, posZ: 0.8 });

  const showFeedback = (ok: string | null, err: string | null) => {
    setMessage(ok);
    setError(err);
  };

  const loadData = async (activeTab: TabKey) => {
    setError(null);
    try {
      if (activeTab === 'overview') {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } else if (activeTab === 'landmarks' || activeTab === 'content') {
        const [lmRes, gRes] = await Promise.all([
          api.get<Landmark[]>('/landmarks/admin/all'),
          api.get<Governorate[]>('/governorates?includeUnpublished=true'),
        ]);
        setLandmarks(lmRes.data);
        setGovernorates(gRes.data);
        if (!newLm.governorateId && gRes.data.length > 0) {
          setNewLm((prev) => ({ ...prev, governorateId: gRes.data[0].id }));
        }
        if (lmRes.data.length > 0) {
          const firstId = lmRes.data[0].id;
          setNewFact((p) => (p.landmarkId ? p : { ...p, landmarkId: firstId }));
          setNewMedia((p) => (p.landmarkId ? p : { ...p, landmarkId: firstId }));
          setNewHotspot((p) => (p.landmarkId ? p : { ...p, landmarkId: firstId }));
        }
      } else if (activeTab === 'reviews' && isAdmin) {
        const res = await api.get<Landmark[]>('/reviews/pending');
        setPendingLandmarks(res.data);
      } else if (activeTab === 'reports') {
        const res = await api.get<ReportItem[]>('/reports');
        setReports(res.data);
      } else if (activeTab === 'users' && isAdmin) {
        const res = await api.get<User[]>('/users');
        setUsers(res.data);
      } else if (activeTab === 'audit' && isAdmin) {
        const res = await api.get<AuditLogItem[]>('/audit-logs');
        setAuditLogs(res.data);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData(tab);
  }, [tab]);

  const handleCreateLandmark = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/landmarks', newLm);
      showFeedback('تم إنشاء المعلم كمسودة (DRAFT). أضف له معلومة موثقة بمصدر ثم أرسله للمراجعة.', null);
      setNewLm({
        ...newLm,
        slug: '',
        nameAr: '',
        district: '',
        summary: '',
        description: '',
        locationDescription: '',
        historicalPeriod: '',
      });
      loadData('landmarks');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleSubmitForReview = async (id: string) => {
    try {
      await api.post(`/landmarks/${id}/submit-review`);
      showFeedback('تم إرسال المعلم للمراجعة الإدارية بنجاح.', null);
      loadData('landmarks');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleReviewDecision = async (landmarkId: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!reviewReason.trim()) {
      showFeedback(null, 'يرجى كتابة سبب القرار (القبول أو الرفض) قبل الاعتماد.');
      return;
    }
    try {
      await api.post('/reviews', {
        landmarkId,
        decision,
        reason: reviewReason.trim(),
      });
      setReviewReason('');
      showFeedback(
        decision === 'APPROVED' ? 'تم اعتماد المعلم ونشره للزوار.' : 'تم رفض نشر المعلم وتسجيل السبب.',
        null,
      );
      loadData('reviews');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleUpdateReport = async (id: string, status: string) => {
    try {
      await api.patch(`/reports/${id}`, { status, resolution: 'تمت المراجعة من مدير النظام.' });
      showFeedback('تم تحديث حالة البلاغ.', null);
      loadData('reports');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleToggleUser = async (user: User) => {
    try {
      await api.patch(`/users/${user.id}`, { isActive: !user.isActive });
      showFeedback(`تم ${user.isActive ? 'تعطيل' : 'تفعيل'} حساب ${user.email}.`, null);
      loadData('users');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await api.patch(`/users/${userId}`, { role });
      showFeedback('تم تحديث دور المستخدم بنجاح.', null);
      loadData('users');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleCreateGov = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/governorates', newGov);
      showFeedback('تمت إضافة المحافظة بنجاح.', null);
      setNewGov({ slug: '', nameAr: '', nameEn: '', description: '', imageUrl: '' });
      loadData('content');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleCreateFact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/heritage-facts', newFact);
      showFeedback('تمت إضافة المعلومة التاريخية والمصدر بنجاح.', null);
      setNewFact({ ...newFact, title: '', content: '', approximateDate: '', sourceName: '', sourceUrl: '' });
      loadData('content');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleCreateMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/media-assets', newMedia);
      showFeedback('تمت إضافة الوسائط والترخيص بنجاح.', null);
      setNewMedia({ ...newMedia, title: '', fileUrl: '', license: '', authorCredit: '', description: '', isAuthorized: false });
      loadData('content');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  const handleCreateHotspot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/hotspots', {
        ...newHotspot,
        posX: Number(newHotspot.posX),
        posY: Number(newHotspot.posY),
        posZ: Number(newHotspot.posZ),
      });
      showFeedback('تمت إضافة النقطة التفاعلية على المجسم 3D بنجاح.', null);
      setNewHotspot({ ...newHotspot, title: '', description: '', sourceName: '' });
      loadData('content');
    } catch (err: any) {
      showFeedback(null, err.message);
    }
  };

  return (
    <div className="container section">
      <h1 className="section-title">لوحة الإدارة ومراجعة المحتوى</h1>
      <p className="section-desc">
        إدارة المعالم، التحقق من المصادر وحقوق الاستخدام، اعتماد النشر، البلاغات، المستخدمين، وسجل الإجراءات (FR-25 – FR-31)
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <button className={`btn btn-sm ${tab === 'overview' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('overview')}>
          <BarChart3 size={15} /> نظرة عامة
        </button>
        <button className={`btn btn-sm ${tab === 'landmarks' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('landmarks')}>
          <LandmarkIcon size={15} /> المعالم والمسودات
        </button>
        <button className={`btn btn-sm ${tab === 'content' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('content')}>
          <Plus size={15} /> المصادر والوسائط والمحافظات
        </button>
        {isAdmin && (
          <button className={`btn btn-sm ${tab === 'reviews' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('reviews')}>
            <CheckCircle2 size={15} /> مراجعة النشر
          </button>
        )}
        <button className={`btn btn-sm ${tab === 'reports' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('reports')}>
          <Flag size={15} /> البلاغات
        </button>
        {isAdmin && (
          <>
            <button className={`btn btn-sm ${tab === 'users' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('users')}>
              <Users size={15} /> المستخدمون والصلاحيات
            </button>
            <button className={`btn btn-sm ${tab === 'audit' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('audit')}>
              <ClipboardList size={15} /> سجل الإجراءات
            </button>
          </>
        )}
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* OVERVIEW */}
      {tab === 'overview' && stats && (
        <div>
          <div className="grid-4" style={{ marginBottom: 22 }}>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>إجمالي المعالم</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{stats.totals.landmarks}</div>
              <div style={{ fontSize: '0.8rem', color: '#8ee5c2' }}>منشور: {stats.totals.publishedLandmarks}</div>
            </div>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>قيد المراجعة</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{stats.totals.pendingReviews}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>تنتظر قرار المدير</div>
            </div>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>المستخدمون المسجلون</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-sky)' }}>{stats.totals.users}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>بلاغات مفتوحة: {stats.totals.openReports}</div>
            </div>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>الحقائق الموثقة والوسائط</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{stats.totals.facts}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>وسائط 3D/صور: {stats.totals.mediaAssets}</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>توزيع المعالم حسب المحافظة</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>المحافظة</th>
                      <th>عدد المعالم</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.landmarksByGovernorate.map((g: any) => (
                      <tr key={g.id}>
                        <td>{g.nameAr}</td>
                        <td><span className="badge">{g.count}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>أحدث الإجراءات الإدارية</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats.recentActivities.map((act: any) => (
                  <div key={act.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-secondary)', fontSize: '0.85rem' }}>
                    <strong>{act.action}</strong> — {act.details || act.entityType}
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                      بواسطة: {act.actor?.fullName || 'النظام'} • {new Date(act.createdAt).toLocaleString('ar-YE')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LANDMARKS MANAGEMENT */}
      {tab === 'landmarks' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <form onSubmit={handleCreateLandmark} className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 14 }}>
              <Plus size={16} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
              إضافة معلم جديد (يُحفظ كمسودة حتى المراجعة)
            </h3>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">اسم المعلم (عربي)</label>
                <input className="input" required value={newLm.nameAr} onChange={(e) => setNewLm({ ...newLm, nameAr: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">المعرف (slug إنجليزي)</label>
                <input className="input" required placeholder="e.g. thula-old-town" value={newLm.slug} onChange={(e) => setNewLm({ ...newLm, slug: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">المحافظة</label>
                <select className="select" required value={newLm.governorateId} onChange={(e) => setNewLm({ ...newLm, governorateId: e.target.value })}>
                  {governorates.map((g) => (
                    <option key={g.id} value={g.id}>{g.nameAr}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">التصنيف</label>
                <select className="select" value={newLm.category} onChange={(e) => setNewLm({ ...newLm, category: e.target.value as LandmarkCategory })}>
                  {(Object.keys(CATEGORY_LABELS) as LandmarkCategory[]).map((k) => (
                    <option key={k} value={k}>{CATEGORY_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">وصف الموقع العام</label>
                <input className="input" required value={newLm.locationDescription} onChange={(e) => setNewLm({ ...newLm, locationDescription: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">ملخص مختصر</label>
                <input className="input" required value={newLm.summary} onChange={(e) => setNewLm({ ...newLm, summary: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">الوصف التفصيلي</label>
              <textarea className="textarea" required value={newLm.description} onChange={(e) => setNewLm({ ...newLm, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">حفظ كمسودة</button>
          </form>

          <div className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>قائمة المعالم ({landmarks.length})</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>المعلم</th>
                    <th>المحافظة</th>
                    <th>الحالة</th>
                    <th>المصادر/الحقائق</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {landmarks.map((lm) => (
                    <tr key={lm.id}>
                      <td><strong>{lm.nameAr}</strong></td>
                      <td>{lm.governorate?.nameAr}</td>
                      <td>
                        <span className={`badge ${lm.status === 'PUBLISHED' ? 'badge-success' : lm.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                          {STATUS_LABELS[lm.status]}
                        </span>
                      </td>
                      <td>{lm._count?.facts ?? 0}</td>
                      <td>
                        {(lm.status === 'DRAFT' || lm.status === 'REJECTED') && (
                          <button className="btn btn-outline btn-sm" onClick={() => handleSubmitForReview(lm.id)}>
                            إرسال للمراجعة
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CONTENT FORMS: Governorates, Facts, Media, Hotspots */}
      {tab === 'content' && (
        <div className="grid-2">
          <form onSubmit={handleCreateFact} className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>إضافة حقيقة تاريخية ومصدر (FR-04, FR-27)</h3>
            <div className="form-group">
              <label className="form-label">المعلم</label>
              <select className="select" required value={newFact.landmarkId} onChange={(e) => setNewFact({ ...newFact, landmarkId: e.target.value })}>
                {landmarks.map((lm) => <option key={lm.id} value={lm.id}>{lm.nameAr}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">عنوان المعلومة</label>
              <input className="input" required value={newFact.title} onChange={(e) => setNewFact({ ...newFact, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">النص</label>
              <textarea className="textarea" required value={newFact.content} onChange={(e) => setNewFact({ ...newFact, content: e.target.value })} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">المصدر المرجعي (إلزامي)</label>
                <input className="input" required value={newFact.sourceName} onChange={(e) => setNewFact({ ...newFact, sourceName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">التاريخ التقريبي</label>
                <input className="input" placeholder="اختياري" value={newFact.approximateDate} onChange={(e) => setNewFact({ ...newFact, approximateDate: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">حفظ المعلومة الموثقة</button>
          </form>

          <form onSubmit={handleCreateMedia} className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>إضافة وسائط وترخيص استخدام (FR-26, FR-27)</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">المعلم</label>
                <select className="select" required value={newMedia.landmarkId} onChange={(e) => setNewMedia({ ...newMedia, landmarkId: e.target.value })}>
                  {landmarks.map((lm) => <option key={lm.id} value={lm.id}>{lm.nameAr}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">نوع الوسائط</label>
                <select className="select" value={newMedia.type} onChange={(e) => setNewMedia({ ...newMedia, type: e.target.value })}>
                  <option value="IMAGE">صورة (IMAGE)</option>
                  <option value="MODEL_3D">مجسم 3D (MODEL_3D)</option>
                  <option value="PANORAMA_360">بانوراما 360° (PANORAMA_360)</option>
                  <option value="INDOOR_TOUR">جولة داخلية (INDOOR_TOUR)</option>
                  <option value="AUDIO">شرح صوتي (AUDIO)</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">العنوان</label>
              <input className="input" required value={newMedia.title} onChange={(e) => setNewMedia({ ...newMedia, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">رابط الملف / النموذج</label>
              <input className="input" required placeholder="https://... أو procedural://..." value={newMedia.fileUrl} onChange={(e) => setNewMedia({ ...newMedia, fileUrl: e.target.value })} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">بيان الترخيص والحقوق (إلزامي)</label>
                <input className="input" required value={newMedia.license} onChange={(e) => setNewMedia({ ...newMedia, license: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">المصدر / المصوّر</label>
                <input className="input" value={newMedia.authorCredit} onChange={(e) => setNewMedia({ ...newMedia, authorCredit: e.target.value })} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: '0.88rem' }}>
              <input type="checkbox" checked={newMedia.isAuthorized} onChange={(e) => setNewMedia({ ...newMedia, isAuthorized: e.target.checked })} />
              مصرّح بالعرض العام للزوار (مع استيفاء إذن الاستخدام)
            </label>
            <button type="submit" className="btn btn-primary btn-sm">إضافة الوسائط</button>
          </form>

          <form onSubmit={handleCreateHotspot} className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>إضافة نقطة تفاعلية على المجسم 3D (FR-10)</h3>
            <div className="form-group">
              <label className="form-label">المعلم</label>
              <select className="select" required value={newHotspot.landmarkId} onChange={(e) => setNewHotspot({ ...newHotspot, landmarkId: e.target.value })}>
                {landmarks.map((lm) => <option key={lm.id} value={lm.id}>{lm.nameAr}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">عنوان النقطة</label>
              <input className="input" required value={newHotspot.title} onChange={(e) => setNewHotspot({ ...newHotspot, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">الشرح</label>
              <textarea className="textarea" required value={newHotspot.description} onChange={(e) => setNewHotspot({ ...newHotspot, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">المصدر المرجعي</label>
              <input className="input" required value={newHotspot.sourceName} onChange={(e) => setNewHotspot({ ...newHotspot, sourceName: e.target.value })} />
            </div>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">X</label>
                <input type="number" step="0.1" className="input" value={newHotspot.posX} onChange={(e) => setNewHotspot({ ...newHotspot, posX: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label">Y</label>
                <input type="number" step="0.1" className="input" value={newHotspot.posY} onChange={(e) => setNewHotspot({ ...newHotspot, posY: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label">Z</label>
                <input type="number" step="0.1" className="input" value={newHotspot.posZ} onChange={(e) => setNewHotspot({ ...newHotspot, posZ: Number(e.target.value) })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">حفظ النقطة التفاعلية</button>
          </form>

          <form onSubmit={handleCreateGov} className="card">
            <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>إضافة محافظة جديدة (FR-25)</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">الاسم بالعربية</label>
                <input className="input" required value={newGov.nameAr} onChange={(e) => setNewGov({ ...newGov, nameAr: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">المعرف (slug إنجليزي)</label>
                <input className="input" required placeholder="e.g. ibb" value={newGov.slug} onChange={(e) => setNewGov({ ...newGov, slug: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">الوصف</label>
              <textarea className="textarea" required value={newGov.description} onChange={(e) => setNewGov({ ...newGov, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">رابط صورة حقيقية (اختياري)</label>
              <input className="input" placeholder="https://commons.wikimedia.org/..." value={newGov.imageUrl} onChange={(e) => setNewGov({ ...newGov, imageUrl: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">إضافة المحافظة</button>
          </form>
        </div>
      )}

      {/* REVIEWS */}
      {tab === 'reviews' && isAdmin && (
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>معالم بانتظار المراجعة الإدارية (FR-27, FR-28)</h3>
          <div className="form-group" style={{ maxWidth: 520 }}>
            <label className="form-label">سبب قرار المراجعة (مطلوب للقبول أو الرفض)</label>
            <input
              className="input"
              placeholder="مثال: تم التحقق من المصادر وحقوق الاستخدام..."
              value={reviewReason}
              onChange={(e) => setReviewReason(e.target.value)}
            />
          </div>

          {pendingLandmarks.length === 0 ? (
            <div className="alert alert-info">لا توجد معالم معلقة للمراجعة حالياً.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {pendingLandmarks.map((lm) => (
                <div key={lm.id} style={{ padding: 16, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <h4>{lm.nameAr} — {lm.governorate?.nameAr}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{lm.summary}</p>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        عدد الحقائق الموثقة: {lm.facts?.length ?? 0} • الوسائط: {lm.mediaAssets?.length ?? 0}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleReviewDecision(lm.id, 'APPROVED')}>
                        <CheckCircle2 size={15} /> قبول ونشر
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleReviewDecision(lm.id, 'REJECTED')}>
                        <XCircle size={15} /> رفض
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>البلاغات الواردة من المستخدمين (FR-30)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>المعلم</th>
                  <th>النوع</th>
                  <th>الوصف</th>
                  <th>الحالة</th>
                  {isAdmin && <th>إجراء</th>}
                </tr>
              </thead>
              <tbody>
                {reports.map((rep) => (
                  <tr key={rep.id}>
                    <td>{rep.landmark?.nameAr}</td>
                    <td><span className="badge">{rep.type}</span></td>
                    <td>{rep.description}</td>
                    <td><span className="badge badge-warning">{rep.status}</span></td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleUpdateReport(rep.id, 'RESOLVED')}>
                            معالجة
                          </button>
                          <button className="btn btn-outline btn-sm" onClick={() => handleUpdateReport(rep.id, 'DISMISSED')}>
                            إغلاق
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && isAdmin && (
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>إدارة المستخدمين والأدوار (FR-29)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>البريد الإلكتروني</th>
                  <th>الدور</th>
                  <th>الحالة</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 'auto', padding: '4px 8px' }}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      >
                        <option value="USER">{ROLE_LABELS.USER}</option>
                        <option value="CONTENT_MANAGER">{ROLE_LABELS.CONTENT_MANAGER}</option>
                        <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? 'نشط' : 'معطل'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => handleToggleUser(u)}>
                        {u.isActive ? 'تعطيل' : 'تفعيل'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AUDIT LOGS */}
      {tab === 'audit' && isAdmin && (
        <div className="card">
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: 12 }}>سجل الإجراءات الإدارية (FR-31)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الإجراء</th>
                  <th>الكيان</th>
                  <th>التفاصيل</th>
                  <th>الفاعل</th>
                  <th>التوقيت</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td><span className="badge">{log.action}</span></td>
                    <td>{log.entityType}</td>
                    <td>{log.details}</td>
                    <td>{log.actor?.fullName || 'النظام'}</td>
                    <td style={{ fontSize: '0.82rem' }}>{new Date(log.createdAt).toLocaleString('ar-YE')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
