import bcrypt from 'bcryptjs';
import {
  User,
  StudentProfile,
  StaffProfile,
  Area,
  Document,
  DocumentVersion,
  DocumentChunk,
  Procedure,
  FAQ,
  Ticket,
  TicketMessage,
  TicketEvent,
  Attachment,
  Notification,
  AuditLog,
  KnowledgeGap,
  Conversation,
  ChatMessage,
  AnswerCitation,
  AnswerFeedback,
} from '../types.js';

// Synchronous default hashed password for 'Demo123!'
// Generated with bcrypt: $2a$10$7b37vP7zL...
const DEMO_PASSWORD_HASH = bcrypt.hashSync('Demo123!', 10);

class DataStore {
  users: User[] = [];
  studentProfiles: StudentProfile[] = [];
  staffProfiles: StaffProfile[] = [];
  areas: Area[] = [];
  documents: Document[] = [];
  documentVersions: DocumentVersion[] = [];
  documentChunks: DocumentChunk[] = [];
  procedures: Procedure[] = [];
  faqs: FAQ[] = [];
  tickets: Ticket[] = [];
  ticketMessages: TicketMessage[] = [];
  ticketEvents: TicketEvent[] = [];
  attachments: Attachment[] = [];
  notifications: Notification[] = [];
  auditLogs: AuditLog[] = [];
  knowledgeGaps: KnowledgeGap[] = [];
  conversations: Conversation[] = [];
  chatMessages: ChatMessage[] = [];
  answerCitations: AnswerCitation[] = [];
  answerFeedbacks: AnswerFeedback[] = [];

  constructor() {
    this.seedInitialData();
  }

  seedInitialData() {
    // 1. Initial Users
    const now = new Date().toISOString();

    const studentUser: User = {
      id: 'usr-student-001',
      name: 'Juan Carlos Pérez Huamán',
      email: 'student.demo@local.test',
      universityCode: '20240123',
      passwordHash: DEMO_PASSWORD_HASH,
      role: 'STUDENT',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const staffUser: User = {
      id: 'usr-staff-001',
      name: 'Lic. Carmen Mendoza Quispe',
      email: 'staff.demo@local.test',
      universityCode: 'ADM9011',
      passwordHash: DEMO_PASSWORD_HASH,
      role: 'STAFF',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const adminUser: User = {
      id: 'usr-admin-001',
      name: 'Dr. Alberto Quispe Cárdenas',
      email: 'admin.demo@local.test',
      universityCode: 'SYS0001',
      passwordHash: DEMO_PASSWORD_HASH,
      role: 'ADMIN',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    this.users = [studentUser, staffUser, adminUser];

    // Profiles
    this.studentProfiles = [
      {
        id: 'prof-stud-001',
        userId: studentUser.id,
        faculty: 'Facultad de Ingeniería de Minas, Geología y Civil',
        school: 'Escuela Profesional de Ingeniería de Sistemas',
        academicCycle: 'Ciclo VIII (2026-I)',
        phone: '966 123 456',
        notificationPreferences: {
          emailTickets: true,
          academicUpdates: true,
          documentUpdates: false,
        },
      },
    ];

    this.staffProfiles = [
      {
        id: 'prof-staff-001',
        userId: staffUser.id,
        areaId: 'area-grados-titulos',
        position: 'Especialista en Atención de Grados y Títulos',
        phone: '966 987 654',
      },
    ];

    // 2. University Areas
    this.areas = [
      {
        id: 'area-grados-titulos',
        name: 'Oficina General de Grados y Títulos',
        description: 'Gestión y emisión de resoluciones rectorales de grados académicos de bachiller, títulos profesionales y duplicados.',
        contactEmail: 'gradosytitulos@unsch.edu.pe',
        phone: '(066) 31-2510 anexo 104',
        responsibleUserId: staffUser.id,
        status: 'ACTIVE',
        targetResponseHours: 24,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'area-matricula',
        name: 'Dirección de Asuntos Académicos y Matrícula',
        description: 'Procesos de matrícula regular, extemporánea, rectificaciones, reservas y convalidaciones.',
        contactEmail: 'matricula@unsch.edu.pe',
        phone: '(066) 31-2510 anexo 102',
        status: 'ACTIVE',
        targetResponseHours: 12,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'area-tesoreria',
        name: 'Unidad de Tesorería y Pagos',
        description: 'Validación de pagos bancarios (Banco de la Nación), liquidación de tasas TUPA y devoluciones.',
        contactEmail: 'tesoreria@unsch.edu.pe',
        phone: '(066) 31-2510 anexo 108',
        status: 'ACTIVE',
        targetResponseHours: 24,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'area-biblioteca',
        name: 'Sistema Integrado de Bibliotecas UNSCH',
        description: 'Gestión de préstamos bibliográficos, repositorio institucional RENATI-UNSCH y emisión de constancias de no adeudo.',
        contactEmail: 'biblioteca@unsch.edu.pe',
        phone: '(066) 31-2510 anexo 115',
        status: 'ACTIVE',
        targetResponseHours: 18,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'area-bienestar',
        name: 'Dirección de Bienestar Universitario',
        description: 'Servicio de comedor universitario, residencia, servicio social, seguro médico y carné universitario.',
        contactEmail: 'bienestar@unsch.edu.pe',
        phone: '(066) 31-2510 anexo 120',
        status: 'ACTIVE',
        targetResponseHours: 24,
        createdAt: now,
        updatedAt: now,
      },
    ];

    // 3. Documents & Versions
    const doc1: Document = {
      id: 'doc-grados-titulos',
      title: 'Reglamento General de Grados y Títulos de la UNSCH',
      category: 'REGULATION',
      description: 'Regula los requisitos, procedimientos, plazos y modalidades para la obtención del Grado Académico de Bachiller y Título Profesional.',
      createdAt: now,
      updatedAt: now,
    };

    const doc2: Document = {
      id: 'doc-matricula',
      title: 'Reglamento de Matrícula y Régimen Académico 2026',
      category: 'REGULATION',
      description: 'Normativa sobre matrícula por créditos, prelaciones, retiro de asignaturas, reserva de matrícula y límite de desaprobaciones.',
      createdAt: now,
      updatedAt: now,
    };

    const doc3: Document = {
      id: 'doc-tupa',
      title: 'Texto Único de Procedimientos Administrativos (TUPA) UNSCH 2026',
      category: 'PROCEDURE',
      description: 'Catálogo oficial de costos, requisitos, base legal y plazos de atención para los trámites universitarios.',
      createdAt: now,
      updatedAt: now,
    };

    const doc4: Document = {
      id: 'doc-carne',
      title: 'Directiva de Emisión y Renovación de Carné Universitario',
      category: 'DIRECTIVE',
      description: 'Disposiciones para el trámite de expedición regular y duplicado del carné universitario emitido en coordinación con SUNEDU.',
      createdAt: now,
      updatedAt: now,
    };

    this.documents = [doc1, doc2, doc3, doc4];

    const ver1: DocumentVersion = {
      id: 'ver-grados-2024',
      documentId: doc1.id,
      version: '2.1 (Res. CU N° 142-2024)',
      publicationDate: '2024-03-15',
      effectiveFrom: '2024-04-01',
      status: 'ACTIVE',
      filePath: '/uploads/reglamento_grados_titulos_unsch_v2.1.pdf',
      fileName: 'reglamento_grados_titulos_unsch_v2.1.pdf',
      mimeType: 'application/pdf',
      fileSize: 3421000,
      processingStatus: 'PROCESSED',
      processedAt: now,
      uploadedById: adminUser.id,
      pageCount: 38,
      createdAt: now,
    };

    const ver2: DocumentVersion = {
      id: 'ver-matricula-2025',
      documentId: doc2.id,
      version: '1.4 (Res. CU N° 089-2025)',
      publicationDate: '2025-01-20',
      effectiveFrom: '2025-02-01',
      status: 'ACTIVE',
      filePath: '/uploads/reglamento_matricula_unsch_2026.pdf',
      fileName: 'reglamento_matricula_unsch_2026.pdf',
      mimeType: 'application/pdf',
      fileSize: 2154000,
      processingStatus: 'PROCESSED',
      processedAt: now,
      uploadedById: adminUser.id,
      pageCount: 26,
      createdAt: now,
    };

    const ver3: DocumentVersion = {
      id: 'ver-tupa-2026',
      documentId: doc3.id,
      version: '3.0 (D.S. N° 004-2023-UNSCH)',
      publicationDate: '2023-11-10',
      effectiveFrom: '2024-01-01',
      status: 'ACTIVE',
      filePath: '/uploads/tupa_unsch_2026.pdf',
      fileName: 'tupa_unsch_2026.pdf',
      mimeType: 'application/pdf',
      fileSize: 4510000,
      processingStatus: 'PROCESSED',
      processedAt: now,
      uploadedById: adminUser.id,
      pageCount: 64,
      createdAt: now,
    };

    const ver4: DocumentVersion = {
      id: 'ver-carne-2026',
      documentId: doc4.id,
      version: '1.0 (Directiva Vicerrectorado N° 012-2026)',
      publicationDate: '2026-02-05',
      effectiveFrom: '2026-02-15',
      status: 'ACTIVE',
      filePath: '/uploads/directiva_carne_universitario_unsch.pdf',
      fileName: 'directiva_carne_universitario_unsch.pdf',
      mimeType: 'application/pdf',
      fileSize: 980000,
      processingStatus: 'PROCESSED',
      processedAt: now,
      uploadedById: adminUser.id,
      pageCount: 12,
      createdAt: now,
    };

    this.documentVersions = [ver1, ver2, ver3, ver4];

    // 4. RAG Chunks with substantive institutional excerpts
    this.documentChunks = [
      {
        id: 'chk-grados-01',
        documentVersionId: ver1.id,
        documentTitle: doc1.title,
        documentCategory: 'REGULATION',
        chunkIndex: 1,
        sectionTitle: 'Capítulo III: Del Grado Académico de Bachiller - Art. 14 al 17',
        pageStart: 12,
        pageEnd: 13,
        tokenCount: 420,
        content: `Artículo 14°.- Para la obtención del Grado Académico de Bachiller en la Universidad Nacional de San Cristóbal de Huamanga (UNSCH), el egresado debe cumplir de manera obligatoria con los siguientes requisitos:
a) Haber aprobado la totalidad de los créditos del plan de estudios correspondiente a su Escuela Profesional (mínimo 205 créditos académicos).
b) Acreditar el conocimiento de un idioma extranjero (preferentemente inglés) o lengua nativa (quechua chanka), en nivel básico como mínimo, certificado por el Centro de Idiomas de la UNSCH o institución convalidada.
c) Constancia de haber concluido y aprobado las Prácticas Preprofesionales (mínimo 3 meses o 480 horas), visada por la Dirección de Escuela.
d) Certificado de no adeudo integral expedido por la Unidad de Tesorería, Biblioteca Central y Laboratorios de Facultad.
e) Pago por derecho de tramitación de Grado de Bachiller según la tasa aprobada en el TUPA institucional (Código Banco de la Nación N° 0124).`,
        createdAt: now,
      },
      {
        id: 'chk-grados-02',
        documentVersionId: ver1.id,
        documentTitle: doc1.title,
        documentCategory: 'REGULATION',
        chunkIndex: 2,
        sectionTitle: 'Capítulo III: Procedimiento de Solicitud de Bachiller - Art. 18 al 20',
        pageStart: 14,
        pageEnd: 15,
        tokenCount: 380,
        content: `Artículo 18°.- El trámite de expedición de diploma de Bachiller se inicia de manera virtual a través del módulo de Trámite Documentario Virtual o presencialmente en Mesa de Partes de la Facultad respectiva.
El plazo referencial de tramitación es de quince (15) días hábiles contados a partir de la emisión del dictamen favorable de la Comisión de Grados y Títulos de la Facultad hasta la aprobación en sesión de Consejo Universitario y emisión de la Resolución Rectoral.
Artículo 19°.- Todo diploma de grado será inscrito en el Registro Nacional de Grados y Títulos de la SUNEDU de manera electrónica dentro de los plazos estipulados por la normativa nacional vigente.`,
        createdAt: now,
      },
      {
        id: 'chk-grados-03',
        documentVersionId: ver1.id,
        documentTitle: doc1.title,
        documentCategory: 'REGULATION',
        chunkIndex: 3,
        sectionTitle: 'Capítulo IV: Del Título Profesional y Modalidades de Tesis - Art. 24 al 28',
        pageStart: 18,
        pageEnd: 20,
        tokenCount: 410,
        content: `Artículo 24°.- La obtención del Título Profesional en la UNSCH requiere contar con el Grado Académico de Bachiller registrado ante la SUNEDU y optar por una de las siguientes modalidades:
1. Aprobación y sustentación pública de una Tesis de investigación.
2. Trabajo de Suficiencia Profesional (para egresados con experiencia laboral comprobada mínima de un año en el área de especialidad).
3. Examen Profesional de Competencias (en las escuelas profesionales que cuenten con reglamento específico aprobado por Consejo Universitario).
Artículo 25°.- El proyecto de tesis debe ser registrado y contar con la designación formal de un Asesor docente nombrado o contratado de la especialidad.`,
        createdAt: now,
      },
      {
        id: 'chk-mat-01',
        documentVersionId: ver2.id,
        documentTitle: doc2.title,
        documentCategory: 'REGULATION',
        chunkIndex: 1,
        sectionTitle: 'Capítulo II: De la Matrícula Regular, Rectificación y Extemporánea - Art. 8 al 12',
        pageStart: 6,
        pageEnd: 8,
        tokenCount: 430,
        content: `Artículo 8°.- La matrícula en la UNSCH se realiza de manera virtual en el Sistema Académico Institucional (SGA-UNSCH) según el cronograma fijado en el Calendario Académico aprobado por Consejo Universitario.
Artículo 9°.- La rectificación de matrícula se efectúa dentro de los cinco (5) días hábiles posteriores a la culminación del proceso de matrícula regular. Permite el cambio de grupo o retiro e inclusión de asignaturas siempre que no exista conflicto de horario ni se incumplan las prelaciones.
Artículo 10°.- La matrícula extemporánea se sujeta al pago de la tasa por recargo establecida en el TUPA y debe ser autorizada por la Dirección de Asuntos Académicos.`,
        createdAt: now,
      },
      {
        id: 'chk-mat-02',
        documentVersionId: ver2.id,
        documentTitle: doc2.title,
        documentCategory: 'REGULATION',
        chunkIndex: 2,
        sectionTitle: 'Capítulo IV: De la Reserva y Suspensión de Matrícula - Art. 18 al 21',
        pageStart: 11,
        pageEnd: 12,
        tokenCount: 390,
        content: `Artículo 18°.- El estudiante tiene derecho a solicitar la reserva de matrícula por razones de salud, trabajo, índole personal o fuerza mayor debidamente justificadas.
La reserva de matrícula puede solicitarse hasta un máximo de tres (3) años lectivos o seis (6) semestres académicos, consecutivos o alternados.
Artículo 19°.- La solicitud de reserva debe presentarse antes de cumplirse el primer mes de iniciadas las actividades lectivas del semestre correspondiente, acompañada de la constancia de pago de trámite en el Banco de la Nación. Cumplido el plazo de reserva, el estudiante debe tramitar su reincorporación académica.`,
        createdAt: now,
      },
      {
        id: 'chk-tupa-01',
        documentVersionId: ver3.id,
        documentTitle: doc3.title,
        documentCategory: 'PROCEDURE',
        chunkIndex: 1,
        sectionTitle: 'Sección 2: Tasas y Derechos Académicos de Pregrado',
        pageStart: 22,
        pageEnd: 24,
        tokenCount: 360,
        content: `Procedimiento N° 14 - Emisión de Constancia de Matrícula o Egresado:
Costo: Gratuito para la primera emisión en línea del semestre vigente. Copias autenticadas o duplicados adicionales: S/. 15.00 en el Banco de la Nación (Tasa 0122).
Procedimiento N° 28 - Expedición de Grado Académico de Bachiller:
Requisitos: Expediente completo visado por Facultad.
Costo por derecho de diploma y medalla: S/. 135.00 (Pregrado).
Plazo máximo de resolución: 15 días hábiles.
Procedimiento N° 35 - Rectificación o Inclusión Extemporánea de Asignaturas:
Costo por asignatura: S/. 20.00. Plazo de atención: 3 días hábiles.`,
        createdAt: now,
      },
      {
        id: 'chk-carne-01',
        documentVersionId: ver4.id,
        documentTitle: doc4.title,
        documentCategory: 'DIRECTIVE',
        chunkIndex: 1,
        sectionTitle: 'Artículo 4°: Proceso de Solicitud y Duplicado de Carné Universitario',
        pageStart: 4,
        pageEnd: 6,
        tokenCount: 350,
        content: `Artículo 4°.- El carné universitario es el documento oficial que acredita la condición de estudiante de la UNSCH y otorga el derecho al pasaje universitario de acuerdo con la Ley N° 26271.
Para el duplicado de carné por pérdida o deterioro:
1. Denuncia policial por pérdida o entrega del carné deteriorado.
2. Pago por derecho de trámite de S/. 25.00 en el Banco de la Nación.
3. Fotografía digital actual tamaño pasaporte con fondo blanco, sin lentes ni accesorios.
4. Registro de solicitud en la Unidad de Asistencia Social de la Dirección de Bienestar Universitario.
El tiempo estimado de entrega depende del cronograma de remisión y troquelado de SUNEDU (aproximadamente 20 a 30 días hábiles).`,
        createdAt: now,
      },
    ];

    // 5. Procedures (Trámites Universitarios)
    this.procedures = [
      {
        id: 'proc-bachiller',
        name: 'Obtención del Grado Académico de Bachiller',
        slug: 'grado-academico-bachiller',
        description: 'Trámite oficial que otorga el diploma de Grado Académico de Bachiller a los egresados que han completado satisfactoriamente su plan de estudios curricular en la UNSCH.',
        category: 'Grados y Títulos',
        areaId: 'area-grados-titulos',
        modality: 'MIXTA',
        estimatedTime: '15 días hábiles',
        cost: 'S/. 135.00 (Tasa Banco de la Nación)',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver1.id,
        demoContent: 'Trámite verificado conforme al Reglamento General de Grados y Títulos (Res. CU N° 142-2024).',
        createdAt: now,
        updatedAt: now,
        requirements: [
          { id: 'req-b1', procedureId: 'proc-bachiller', text: 'Haber aprobado la totalidad del plan de estudios (mínimo 205 créditos académicos).', position: 1 },
          { id: 'req-b2', procedureId: 'proc-bachiller', text: 'Acreditación de idioma extranjero o quechua en nivel básico mínimo.', position: 2 },
          { id: 'req-b3', procedureId: 'proc-bachiller', text: 'Constancia de Prácticas Preprofesionales visada por la Dirección de Escuela.', position: 3 },
          { id: 'req-b4', procedureId: 'proc-bachiller', text: 'Constancia de no adeudo expedida por Tesorería y Biblioteca Central.', position: 4 },
          { id: 'req-b5', procedureId: 'proc-bachiller', text: 'Comprobante de pago de la tasa TUPA (S/. 135.00).', position: 5 },
          { id: 'req-b6', procedureId: 'proc-bachiller', text: 'Tres fotografías tamaño pasaporte fondo blanco con vestimenta formal.', position: 6 },
        ],
        steps: [
          { id: 'stp-b1', procedureId: 'proc-bachiller', title: 'Paso 1: Solicitud y Mesa de Partes', description: 'Presentar solicitud en formato único FUT virtual o presencial en la Facultad adjuntando requisitos.', position: 1 },
          { id: 'stp-b2', procedureId: 'proc-bachiller', title: 'Paso 2: Dictamen de Comisión', description: 'La Comisión de Grados y Títulos revisa la carpeta académica y emite el dictamen correspondiente (5 días).', position: 2 },
          { id: 'stp-b3', procedureId: 'proc-bachiller', title: 'Paso 3: Aprobación en Consejo de Facultad', description: 'El Consejo de Facultad aprueba el otorgamiento del grado y eleva el expediente al Consejo Universitario.', position: 3 },
          { id: 'stp-b4', procedureId: 'proc-bachiller', title: 'Paso 4: Resolución Rectoral y SUNEDU', description: 'Emisión de la Resolución Rectoral, caligrafiado del diploma e inscripción en el Registro Nacional de SUNEDU.', position: 4 },
        ],
      },
      {
        id: 'proc-reserva',
        name: 'Reserva de Matrícula',
        slug: 'reserva-de-matricula',
        description: 'Permite suspender temporalmente los estudios académicos por motivos de salud, laborales o personales hasta por un máximo de tres (3) años lectivos.',
        category: 'Matrícula',
        areaId: 'area-matricula',
        modality: 'VIRTUAL',
        estimatedTime: '5 días hábiles',
        cost: 'S/. 25.00',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver2.id,
        demoContent: 'Conforme al Art. 18° del Reglamento de Matrícula y Régimen Académico UNSCH.',
        createdAt: now,
        updatedAt: now,
        requirements: [
          { id: 'req-r1', procedureId: 'proc-reserva', text: 'Solicitud formal dirigida al Decano de la Facultad justificando el motivo.', position: 1 },
          { id: 'req-r2', procedureId: 'proc-reserva', text: 'Documento sustentatorio (certificado médico, constancia laboral o declaración jurada).', position: 2 },
          { id: 'req-r3', procedureId: 'proc-reserva', text: 'Comprobante de pago por derecho de reserva de matrícula.', position: 3 },
          { id: 'req-r4', procedureId: 'proc-reserva', text: 'Presentar dentro del primer mes de iniciado el semestre académico.', position: 4 },
        ],
        steps: [
          { id: 'stp-r1', procedureId: 'proc-reserva', title: 'Registro de solicitud', description: 'Ingresar al módulo de Trámites del SGA-UNSCH y cargar los sustentos.', position: 1 },
          { id: 'stp-r2', procedureId: 'proc-reserva', title: 'Emisión de Resolución Decanal', description: 'La Facultad emite la resolución de reserva y notifica a Registros Académicos.', position: 2 },
        ],
      },
      {
        id: 'proc-rectificacion',
        name: 'Rectificación de Matrícula',
        slug: 'rectificacion-de-matricula',
        description: 'Permite al estudiante modificar asignaturas o grupos horarios registrados durante la matrícula regular dentro del plazo establecido.',
        category: 'Matrícula',
        areaId: 'area-matricula',
        modality: 'VIRTUAL',
        estimatedTime: '3 días hábiles',
        cost: 'S/. 20.00 por asignatura modificada',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver2.id,
        createdAt: now,
        updatedAt: now,
        requirements: [
          { id: 'req-rc1', procedureId: 'proc-rectificacion', text: 'Estar matriculado regularmente en el semestre vigente.', position: 1 },
          { id: 'req-rc2', procedureId: 'proc-rectificacion', text: 'Disponibilidad de vacante en el grupo horario solicitado.', position: 2 },
          { id: 'req-rc3', procedureId: 'proc-rectificacion', text: 'No tener cruce de horarios ni infringir el régimen de prelación.', position: 3 },
        ],
        steps: [
          { id: 'stp-rc1', procedureId: 'proc-rectificacion', title: 'Selección en SGA', description: 'Elegir las asignaturas a cambiar dentro del período de rectificación.', position: 1 },
          { id: 'stp-rc2', procedureId: 'proc-rectificacion', title: 'Validación en línea', description: 'Confirmación instantánea de vacante y emisión de ficha rectificada.', position: 2 },
        ],
      },
      {
        id: 'proc-carne-dup',
        name: 'Duplicado de Carné Universitario',
        slug: 'duplicado-carne-universitario',
        description: 'Expedición de un nuevo carné universitario oficial por pérdida, robo o deterioro durante el año lectivo en curso.',
        category: 'Bienestar Universitario',
        areaId: 'area-bienestar',
        modality: 'MIXTA',
        estimatedTime: '20 a 30 días hábiles (troquelado SUNEDU)',
        cost: 'S/. 25.00',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver4.id,
        createdAt: now,
        updatedAt: now,
        requirements: [
          { id: 'req-cd1', procedureId: 'proc-carne-dup', text: 'Copia simple de denuncia policial en caso de pérdida o robo.', position: 1 },
          { id: 'req-cd2', procedureId: 'proc-carne-dup', text: 'Pago de la tasa de S/. 25.00 en ventanilla o Pagalo.pe (SUNEDU).', position: 2 },
          { id: 'req-cd3', procedureId: 'proc-carne-dup', text: 'Fotografía digital tamaño pasaporte actualizada.', position: 3 },
        ],
        steps: [
          { id: 'stp-cd1', procedureId: 'proc-carne-dup', title: 'Registro en Bienestar', description: 'Presentar expediente en la oficina de Asistencia Social de Bienestar Universitario.', position: 1 },
          { id: 'stp-cd2', procedureId: 'proc-carne-dup', title: 'Envío y entrega', description: 'La universidad tramita ante SUNEDU y entrega el plástico oficial al estudiante.', position: 2 },
        ],
      },
      {
        id: 'proc-constancia-estudios',
        name: 'Constancia de Matrícula y Egresado',
        slug: 'constancia-estudios-egresado',
        description: 'Documento oficial con firma digital y código QR que acredita la condición de estudiante matriculado o egresado de la UNSCH.',
        category: 'Académico',
        areaId: 'area-matricula',
        modality: 'VIRTUAL',
        estimatedTime: '24 a 48 horas',
        cost: 'Gratuito en primera emisión semestral / S/. 15.00 copias adicionales',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver3.id,
        createdAt: now,
        updatedAt: now,
        requirements: [
          { id: 'req-ce1', procedureId: 'proc-constancia-estudios', text: 'Estar registrado como alumno regular o egresado en el sistema.', position: 1 },
          { id: 'req-ce2', procedureId: 'proc-constancia-estudios', text: 'No registrar deudas pendientes con Tesorería ni Biblioteca.', position: 2 },
        ],
        steps: [
          { id: 'stp-ce1', procedureId: 'proc-constancia-estudios', title: 'Generación digital', description: 'Solicitar en el portal estudiantil y descargar el PDF firmado digitalmente.', position: 1 },
        ],
      },
    ];

    // 6. FAQs
    this.faqs = [
      {
        id: 'faq-01',
        question: '¿Cuántos créditos como mínimo exige la UNSCH para obtener el Grado de Bachiller?',
        answer: 'De acuerdo al Artículo 14° del Reglamento General de Grados y Títulos (Res. CU N° 142-2024), se requiere haber aprobado la totalidad de asignaturas del plan de estudios de tu Escuela Profesional, con un mínimo obligatorio de 205 créditos académicos acumulados.',
        category: 'Grados y Títulos',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver1.id,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'faq-02',
        question: '¿Por cuánto tiempo máximo puedo solicitar la reserva de matrícula?',
        answer: 'Según el Artículo 18° del Reglamento de Matrícula y Régimen Académico, puedes solicitar la reserva de matrícula hasta por un máximo de tres (3) años lectivos o seis (6) semestres académicos, ya sean consecutivos o alternados, presentando tu solicitud dentro del primer mes de clases.',
        category: 'Matrícula',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver2.id,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'faq-03',
        question: '¿Qué nivel de idioma extranjero se solicita para el Grado de Bachiller?',
        answer: 'Se requiere certificar como mínimo el nivel BÁSICO de un idioma extranjero (preferentemente inglés) o lengua originaria (quechua), avalado por el Centro de Idiomas de la UNSCH o institución convalidada mediante resolución de Facultad.',
        category: 'Grados y Títulos',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver1.id,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'faq-04',
        question: '¿Qué debo hacer si extravié mi carné universitario?',
        answer: 'Debes presentar la denuncia policial por pérdida, abonar la tasa de S/. 25.00 en el Banco de la Nación y acercarte a la Dirección de Bienestar Universitario con una fotografía tamaño pasaporte con fondo blanco para gestionar el duplicado ante SUNEDU.',
        category: 'Bienestar Universitario',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver4.id,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'faq-05',
        question: '¿Dónde y cómo pago las tasas administrativas universitarias?',
        answer: 'Todos los pagos por conceptos del TUPA se realizan en las agencias del Banco de la Nación o mediante la plataforma digital Pagalo.pe indicando el código de trámite correspondiente y tu código universitario o DNI.',
        category: 'Pagos y Tesorería',
        status: 'ACTIVE',
        sourceDocumentVersionId: ver3.id,
        createdAt: now,
        updatedAt: now,
      },
    ];

    // 7. Initial Tickets
    const ticket1: Ticket = {
      id: 'tkt-001042',
      code: 'TK-001042',
      studentId: studentUser.id,
      areaId: 'area-grados-titulos',
      assignedToId: staffUser.id,
      category: 'Grados y Títulos',
      subject: 'Validación de constancia de idioma extranjero para Bachiller',
      description: 'Presenté mi certificado de inglés nivel básico expedido por el Centro de Idiomas de la UNSCH el 12 de febrero, pero en el sistema aún figura como pendiente de validación.',
      priority: 'MEDIUM',
      status: 'ANSWERED',
      createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      resolvedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    };

    const ticket2: Ticket = {
      id: 'tkt-001043',
      code: 'TK-001043',
      studentId: studentUser.id,
      areaId: 'area-matricula',
      category: 'Matrícula',
      subject: 'Inclusión de asignatura por ampliación de vacante',
      description: 'Requiero la inclusión de la asignatura de Gestión de Proyectos TI (IS-542) debido a que es prerrequisito para el siguiente ciclo y se amplió vacante según resolución decanal.',
      priority: 'HIGH',
      status: 'IN_REVIEW',
      createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    };

    const ticket3: Ticket = {
      id: 'tkt-001044',
      code: 'TK-001044',
      studentId: studentUser.id,
      areaId: 'area-bienestar',
      category: 'Bienestar Universitario',
      subject: 'Consulta sobre cronograma de entrega de carné universitario 2026',
      description: 'Tramité el duplicado de mi carné el mes pasado y quisiera confirmar si ya se encuentra listo para recojo en la oficina de Bienestar.',
      priority: 'LOW',
      status: 'PENDING',
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    };

    this.tickets = [ticket1, ticket2, ticket3];

    // Messages for Ticket 1
    this.ticketMessages = [
      {
        id: 'msg-t1-1',
        ticketId: ticket1.id,
        authorId: studentUser.id,
        authorName: studentUser.name,
        authorRole: 'STUDENT',
        message: 'Buenas tardes. Adjunto el comprobante y el certificado del Centro de Idiomas para que pueda ser actualizado en el sistema de Grados y Títulos.',
        isInternal: false,
        createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      },
      {
        id: 'msg-t1-2',
        ticketId: ticket1.id,
        authorId: staffUser.id,
        authorName: staffUser.name,
        authorRole: 'STAFF',
        message: 'Revisado en el sistema interno de la Escuela de Idiomas: el certificado N° CI-2026-089 es conforme. Procedo a emitir la conformidad de carpeta.',
        isInternal: true, // INTERNAL NOTE (Staff/Admin only!)
        createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
      {
        id: 'msg-t1-3',
        ticketId: ticket1.id,
        authorId: staffUser.id,
        authorName: staffUser.name,
        authorRole: 'STAFF',
        message: 'Estimado estudiante Juan Carlos: se ha verificado el certificado satisfactoriamente. Su estado en el sistema SGA ha sido actualizado a "APTO EN IDIOMAS". Puede continuar con la presentación de su carpeta de Bachiller.',
        isInternal: false,
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
    ];

    // Events / Timeline for Ticket 1
    this.ticketEvents = [
      {
        id: 'evt-t1-1',
        ticketId: ticket1.id,
        actorId: studentUser.id,
        actorName: studentUser.name,
        type: 'CREATED',
        toStatus: 'PENDING',
        description: 'Ticket registrado por el estudiante desde la mesa de ayuda.',
        createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      },
      {
        id: 'evt-t1-2',
        ticketId: ticket1.id,
        actorId: staffUser.id,
        actorName: staffUser.name,
        type: 'ASSIGNED',
        fromStatus: 'PENDING',
        toStatus: 'ASSIGNED',
        description: 'Ticket asignado a Lic. Carmen Mendoza Quispe.',
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'evt-t1-3',
        ticketId: ticket1.id,
        actorId: staffUser.id,
        actorName: staffUser.name,
        type: 'IN_REVIEW',
        fromStatus: 'ASSIGNED',
        toStatus: 'IN_REVIEW',
        description: 'Expediente en verificación con Centro de Idiomas.',
        createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
      {
        id: 'evt-t1-4',
        ticketId: ticket1.id,
        actorId: staffUser.id,
        actorName: staffUser.name,
        type: 'ANSWERED',
        fromStatus: 'IN_REVIEW',
        toStatus: 'ANSWERED',
        description: 'Respuesta oficial enviada al estudiante con conformidad.',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
    ];

    // 8. Notifications
    this.notifications = [
      {
        id: 'notif-01',
        userId: studentUser.id,
        type: 'TICKET_ANSWER',
        title: 'Ticket TK-001042 respondido',
        message: 'La Oficina de Grados y Títulos ha emitido una respuesta oficial sobre tu consulta de idioma.',
        targetUrl: '/app/tickets/tkt-001042',
        readAt: undefined,
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
      {
        id: 'notif-02',
        userId: studentUser.id,
        type: 'DOC_UPDATE',
        title: 'Actualización Normativa UNSCH',
        message: 'Se publicó la nueva versión de la Directiva de Carné Universitario 2026.',
        targetUrl: '/app/documentos/ver-carne-2026',
        readAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'notif-03',
        userId: staffUser.id,
        type: 'TICKET_UPDATE',
        title: 'Nuevo ticket en tu área',
        message: 'Se asignó el ticket TK-001042 referente a Grados y Títulos.',
        targetUrl: '/staff/tickets/tkt-001042',
        readAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
    ];

    // 9. Initial Conversation with YachayBot
    const conv1: Conversation = {
      id: 'conv-demo-01',
      userId: studentUser.id,
      title: 'Requisitos para obtener el Grado de Bachiller en la UNSCH',
      category: 'BACHILLER',
      createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    };

    this.conversations = [conv1];

    const chatMsg1: ChatMessage = {
      id: 'cmsg-01',
      conversationId: conv1.id,
      role: 'USER',
      content: '¿Cuáles son los requisitos obligatorios para tramitar mi Grado Académico de Bachiller?',
      createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    };

    const chatMsg2: ChatMessage = {
      id: 'cmsg-02',
      conversationId: conv1.id,
      role: 'ASSISTANT',
      content: `De acuerdo al **Artículo 14° del Reglamento General de Grados y Títulos de la UNSCH (Resolución de Consejo Universitario N° 142-2024)**, para obtener el Grado Académico de Bachiller debes cumplir obligatoriamente con:

1. **Aprobación del Plan Curricular:** Haber aprobado la totalidad de los créditos académicos correspondientes a tu Escuela Profesional (mínimo 205 créditos).
2. **Acreditación de Idioma:** Certificado de conocimiento de un idioma extranjero (preferentemente inglés) o lengua originaria (quechua chanka) en nivel **básico como mínimo**, avalado por el Centro de Idiomas de la UNSCH.
3. **Prácticas Preprofesionales:** Constancia de haber concluido y aprobado las prácticas preprofesionales (mínimo 480 horas o 3 meses), visada por la Dirección de Escuela.
4. **Constancias de No Adeudo:** Constancia integral de no adeudo con Tesorería, Biblioteca Central y Laboratorios de la Facultad.
5. **Derecho de Trámite:** Pago de la tasa TUPA de **S/. 135.00** en el Banco de la Nación (Tasa N° 0124).
6. **Fotografías:** Tres fotografías tamaño pasaporte fondo blanco en vestimenta formal.

El plazo referencial de tramitación es de aproximadamente quince (15) días hábiles tras el dictamen favorable de la Comisión de Facultad.`,
      supportLevel: 'HIGH',
      suggestCreateTicket: false,
      followUpQuestions: [
        '¿Dónde se presenta la carpeta física de Bachiller?',
        '¿Cómo convalido mi certificado de inglés si estudié en otra institución?',
        '¿Cuánto tiempo tarda la inscripción en el registro nacional de SUNEDU?'
      ],
      createdAt: new Date(Date.now() - 48 * 3600 * 1000 + 3000).toISOString(),
    };

    this.chatMessages = [chatMsg1, chatMsg2];

    const cit1: AnswerCitation = {
      id: 'cit-01',
      messageId: chatMsg2.id,
      documentVersionId: ver1.id,
      documentTitle: doc1.title,
      version: ver1.version,
      documentChunkId: 'chk-grados-01',
      pageStart: 12,
      pageEnd: 13,
      sectionTitle: 'Capítulo III: Del Grado Académico de Bachiller - Art. 14 al 17',
      excerpt: 'Artículo 14°.- Para la obtención del Grado Académico de Bachiller en la Universidad Nacional de San Cristóbal de Huamanga (UNSCH), el egresado debe cumplir de manera obligatoria con los siguientes requisitos: a) Haber aprobado la totalidad de los créditos del plan de estudios...',
      position: 1,
    };

    const cit2: AnswerCitation = {
      id: 'cit-02',
      messageId: chatMsg2.id,
      documentVersionId: ver3.id,
      documentTitle: doc3.title,
      version: ver3.version,
      documentChunkId: 'chk-tupa-01',
      pageStart: 22,
      pageEnd: 24,
      sectionTitle: 'Sección 2: Tasas y Derechos Académicos de Pregrado',
      excerpt: 'Procedimiento N° 28 - Expedición de Grado Académico de Bachiller: Requisitos: Expediente completo visado por Facultad. Costo por derecho de diploma y medalla: S/. 135.00 (Pregrado). Plazo máximo de resolución: 15 días hábiles.',
      position: 2,
    };

    this.answerCitations = [cit1, cit2];

    // 10. Audit Logs
    this.auditLogs = [
      {
        id: 'aud-001',
        userId: adminUser.id,
        userName: adminUser.name,
        userRole: 'ADMIN',
        action: 'DOCUMENT_PROCESSED',
        module: 'RAG_KNOWLEDGE_BASE',
        entityType: 'DocumentVersion',
        entityId: ver1.id,
        metadata: { fileName: ver1.fileName, chunkCount: 3, model: 'gemini-embedding-2-preview' },
        ipAddress: '190.237.45.12',
        createdAt: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
      },
      {
        id: 'aud-002',
        userId: staffUser.id,
        userName: staffUser.name,
        userRole: 'STAFF',
        action: 'TICKET_STATUS_CHANGED',
        module: 'TICKETS',
        entityType: 'Ticket',
        entityId: ticket1.id,
        metadata: { ticketCode: ticket1.code, fromStatus: 'IN_REVIEW', toStatus: 'ANSWERED' },
        ipAddress: '190.237.45.14',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
      {
        id: 'aud-003',
        userId: adminUser.id,
        userName: adminUser.name,
        userRole: 'ADMIN',
        action: 'AREA_UPDATED',
        module: 'AREAS',
        entityType: 'Area',
        entityId: 'area-matricula',
        metadata: { targetResponseHours: 12 },
        ipAddress: '190.237.45.12',
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
    ];

    // 11. Knowledge Gaps (Uncovered queries)
    this.knowledgeGaps = [
      {
        id: 'gap-01',
        normalizedQuestion: 'cronograma y requisitos de subvencion alimentaria comedor 2026',
        sampleQuestion: '¿Cuándo sale la convocatoria del comedor universitario para ingresantes?',
        category: 'BIENESTAR',
        occurrences: 14,
        lastAskedAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
        status: 'OPEN',
        createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
      },
      {
        id: 'gap-02',
        normalizedQuestion: 'pago de seguro estudiantil semestral banco de la nacion',
        sampleQuestion: '¿Cómo pago el seguro de salud estudiantil si soy ingresante?',
        category: 'PAGOS',
        occurrences: 8,
        lastAskedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
        status: 'OPEN',
        createdAt: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      },
    ];
  }

  // --- Methods for Users & Profiles ---
  findUserByEmailOrCode(identifier: string): User | undefined {
    const clean = identifier.trim().toLowerCase();
    const exact = this.users.find(
      (u) => u.email.toLowerCase() === clean || u.universityCode.toLowerCase() === clean
    );
    if (exact) return exact;

    // Support common demo codes and aliases
    if (['2022019482', '20240123', 'student', 'alumno', 'estudiante'].includes(clean)) {
      return this.users.find((u) => u.role === 'STUDENT');
    }
    if (['adm9011', 'staff', 'docente', 'personal', 'mesa'].includes(clean)) {
      return this.users.find((u) => u.role === 'STAFF');
    }
    if (['sys0001', 'admin', 'administrador', 'director'].includes(clean)) {
      return this.users.find((u) => u.role === 'ADMIN');
    }

    return undefined;
  }

  findUserById(id: string): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  getStudentProfile(userId: string): StudentProfile | undefined {
    return this.studentProfiles.find((p) => p.userId === userId);
  }

  getStaffProfile(userId: string): StaffProfile | undefined {
    return this.staffProfiles.find((p) => p.userId === userId);
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;
    this.users[index] = { ...this.users[index], ...updates, updatedAt: new Date().toISOString() };
    return this.users[index];
  }

  updateStudentProfile(userId: string, updates: Partial<StudentProfile>): StudentProfile | undefined {
    const index = this.studentProfiles.findIndex((p) => p.userId === userId);
    if (index === -1) return undefined;
    this.studentProfiles[index] = { ...this.studentProfiles[index], ...updates };
    return this.studentProfiles[index];
  }

  // --- Methods for Audit ---
  logAudit(entry: Omit<AuditLog, 'id' | 'createdAt'>) {
    const log: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 500) {
      this.auditLogs.pop();
    }
    return log;
  }

  // --- Methods for Notifications ---
  createNotification(entry: Omit<Notification, 'id' | 'createdAt'>) {
    const notif: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    };
    this.notifications.unshift(notif);
    return notif;
  }

  // --- Knowledge Gaps ---
  recordUncoveredQuestion(question: string, category: string) {
    const normalized = question
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 8)
      .join(' ');

    const existing = this.knowledgeGaps.find(
      (g) => g.normalizedQuestion === normalized || g.sampleQuestion.toLowerCase() === question.toLowerCase()
    );

    if (existing) {
      existing.occurrences += 1;
      existing.lastAskedAt = new Date().toISOString();
      existing.updatedAt = new Date().toISOString();
    } else {
      this.knowledgeGaps.unshift({
        id: `gap-${Date.now()}`,
        normalizedQuestion: normalized || question.slice(0, 60),
        sampleQuestion: question,
        category: category || 'OTROS',
        occurrences: 1,
        lastAskedAt: new Date().toISOString(),
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }
}

export const db = new DataStore();
