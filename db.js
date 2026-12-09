const STORAGE_KEY = 'lokawork_todo_workspace_data';
const LEGACY_STORAGE_KEY = 'taskify_todo_workspace_data';
const ARCHIVED_IDS_KEY = 'lokawork_archived_task_ids';
const SUPABASE_URL = 'https://jvvrcubozatithlukqhx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3RKoPb3Q0Bm6wGFWghBKOQ_njhEqcaQ';

// Inisialisasi Klien Supabase jika library tersedia
let supabaseClient = null;
if (window.supabase && typeof window.supabase.createClient === 'function') {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (error) {
    console.warn('Inisialisasi Supabase gagal, beralih ke mode offline:', error);
  }
}

// Objek Manajemen Database & Autentikasi Lokawork
const taskDb = {
  currentUserId: null,
  realtimeChannel: null,

  isConfigured() {
    return Boolean(supabaseClient);
  },

  setCurrentUserId(userId) {
    this.currentUserId = userId || null;
  },

  getScopedStorageKey(baseKey) {
    const suffix = this.currentUserId ? `_${this.currentUserId}` : '_guest';
    return `${baseKey}${suffix}`;
  },

  // --- Autentikasi Supabase ---
  async getSession() {
    if (!supabaseClient) return null;
    try {
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) return null;
      return data?.session || null;
    } catch {
      return null;
    }
  },

  async getFreshUser() {
    if (!supabaseClient || !this.currentUserId) return null;
    try {
      const { data, error } = await supabaseClient.auth.getUser();
      if (error) return null;
      return data?.user || null;
    } catch {
      return null;
    }
  },

  onAuthStateChange(callback) {
    if (!supabaseClient) return null;
    const { data } = supabaseClient.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
    return data?.subscription || null;
  },

  async signIn(email, password) {
    if (!supabaseClient) {
      return { user: null, session: null, error: { message: 'Koneksi cloud tidak tersedia.' } };
    }
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      return {
        user: data?.user || null,
        session: data?.session || null,
        error
      };
    } catch (error) {
      return { user: null, session: null, error };
    }
  },

  async signUp(email, password, fullName) {
    if (!supabaseClient) {
      return { user: null, session: null, needsEmailConfirm: false, error: { message: 'Koneksi cloud tidak tersedia.' } };
    }
    try {
      const signUpOptions = {
        data: {
          full_name: fullName.trim()
        }
      };
      if (window.location.protocol.startsWith('http')) {
        signUpOptions.emailRedirectTo = `${window.location.origin}${window.location.pathname}`;
      }

      const { data, error } = await supabaseClient.auth.signUp({
        email: email.trim(),
        password,
        options: signUpOptions
      });
      const user = data?.user || null;
      const session = data?.session || null;
      const alreadyRegistered = Boolean(user && !session && !error && Array.isArray(user.identities) && user.identities.length === 0);
      return {
        user,
        session,
        alreadyRegistered,
        needsEmailConfirm: Boolean(user && !session && !error && !alreadyRegistered),
        error
      };
    } catch (error) {
      return { user: null, session: null, needsEmailConfirm: false, error };
    }
  },

  async signInWithGoogle() {
    if (!supabaseClient) {
      return { data: null, error: { message: 'Koneksi cloud tidak tersedia.' } };
    }
    try {
      const options = {};
      if (window.location.protocol.startsWith('http')) {
        options.redirectTo = `${window.location.origin}${window.location.pathname}`;
      }
      const { data, error } = await supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signOut() {
    this.unsubscribeTasks();
    this.currentUserId = null;
    if (!supabaseClient) return { error: null };
    try {
      return await supabaseClient.auth.signOut();
    } catch (error) {
      return { error };
    }
  },

  async updateProfileName(fullName) {
    if (!supabaseClient || !this.currentUserId) return false;
    const cleanName = fullName.trim();
    try {
      const { error } = await supabaseClient.auth.updateUser({
        data: {
          display_name: cleanName,
          full_name: cleanName
        }
      });
      if (!error && this.realtimeChannel) {
        this.realtimeChannel.send({
          type: 'broadcast',
          event: 'profile_updated',
          payload: { displayName: cleanName }
        });
      }
      return !error;
    } catch {
      return false;
    }
  },

  // --- Cache Lokal (Diisolasi per Akun) ---
  getArchivedIds() {
    try {
      const scopedKey = this.getScopedStorageKey(ARCHIVED_IDS_KEY);
      const raw = localStorage.getItem(scopedKey) || (!this.currentUserId ? localStorage.getItem(ARCHIVED_IDS_KEY) : null);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Abaikan jika gagal membaca
    }
    return [];
  },

  saveArchivedIds(ids) {
    try {
      localStorage.setItem(this.getScopedStorageKey(ARCHIVED_IDS_KEY), JSON.stringify(ids));
    } catch {
      // Abaikan jika storage penuh
    }
  },

  hasLocalCache() {
    try {
      const scopedKey = this.getScopedStorageKey(STORAGE_KEY);
      if (localStorage.getItem(scopedKey) !== null) return true;
      if (!this.currentUserId) {
        return localStorage.getItem(STORAGE_KEY) !== null || localStorage.getItem(LEGACY_STORAGE_KEY) !== null;
      }
      return false;
    } catch {
      return false;
    }
  },

  getLocalTasks() {
    try {
      const scopedKey = this.getScopedStorageKey(STORAGE_KEY);
      let rawData = localStorage.getItem(scopedKey);
      if (rawData === null && !this.currentUserId) {
        rawData = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      }
      if (rawData) {
        const parsed = JSON.parse(rawData);
        if (Array.isArray(parsed)) {
          const archivedSet = new Set(this.getArchivedIds());
          const cleaned = parsed
            .filter((t) => this.currentUserId || (t.id !== 'task_sample_1' && t.id !== 'task_sample_2'))
            .map((t) => ({
              ...t,
              notes: typeof t.notes === 'string' ? t.notes : '',
              isArchived: Boolean(t.isArchived || archivedSet.has(t.id))
            }));
          if (!this.currentUserId && cleaned.length !== parsed.length) {
            this.saveLocalTasks(cleaned);
          }
          return cleaned;
        }
      }
    } catch (error) {
      console.warn('Gagal membaca cache lokal:', error);
    }
    return [];
  },

  saveLocalTasks(tasks) {
    try {
      localStorage.setItem(this.getScopedStorageKey(STORAGE_KEY), JSON.stringify(tasks));
      const archivedIds = tasks.filter((t) => t.isArchived).map((t) => t.id);
      this.saveArchivedIds(archivedIds);
    } catch (error) {
      console.warn('Gagal menyimpan cache lokal:', error);
    }
  },

  // Normalisasi entitas tugas dari baris Supabase
  formatDbTask(item) {
    const createdAt = item.created_at || new Date().toISOString();
    return {
      id: item.id,
      title: item.title,
      notes: typeof item.notes === 'string' ? item.notes : '',
      status: item.status,
      deadline: item.deadline || null,
      priority: item.priority || 'Sedang',
      isArchived: Boolean(item.is_archived),
      createdAt,
      updatedAt: item.updated_at || createdAt
    };
  },

  // --- CRUD Supabase (Tersinkronisasi per User ID) ---
  async fetchTasks() {
    if (!supabaseClient || !this.currentUserId) {
      return {
        tasks: this.getLocalTasks(),
        isCloud: false
      };
    }

    try {
      const { data, error } = await supabaseClient
        .from('tasks')
        .select('*')
        .eq('user_id', this.currentUserId)
        .order('created_at', { ascending: false });

      if (error || !Array.isArray(data)) {
        return {
          tasks: this.getLocalTasks(),
          isCloud: false
        };
      }

      const formattedTasks = data.map((item) => this.formatDbTask(item));
      this.saveLocalTasks(formattedTasks);

      return {
        tasks: formattedTasks,
        isCloud: true
      };
    } catch {
      return {
        tasks: this.getLocalTasks(),
        isCloud: false
      };
    }
  },

  async addTask(task) {
    if (!supabaseClient || !this.currentUserId) {
      return false;
    }

    const nowIso = new Date().toISOString();
    const payload = {
      id: task.id,
      user_id: this.currentUserId,
      title: task.title,
      notes: typeof task.notes === 'string' ? task.notes : '',
      status: task.status,
      deadline: task.deadline,
      priority: task.priority || 'Sedang',
      is_archived: Boolean(task.isArchived),
      updated_at: nowIso
    };

    try {
      const { error } = await supabaseClient.from('tasks').insert([payload]);
      return !error;
    } catch {
      return false;
    }
  },

  async updateTaskFields(taskId, fields) {
    if (!supabaseClient || !this.currentUserId) {
      return false;
    }

    try {
      const { error } = await supabaseClient
        .from('tasks')
        .update({
          ...fields,
          updated_at: new Date().toISOString()
        })
        .eq('id', taskId)
        .eq('user_id', this.currentUserId);

      return !error;
    } catch {
      return false;
    }
  },

  updateTaskStatus(taskId, newStatus) {
    return this.updateTaskFields(taskId, { status: newStatus });
  },

  updateTaskDetails(taskId, title, deadline, priority, notes) {
    const payload = {
      title: title.trim(),
      deadline,
      priority: priority || 'Sedang'
    };
    if (typeof notes === 'string') {
      payload.notes = notes;
    }
    return this.updateTaskFields(taskId, payload);
  },

  updateTaskNotes(taskId, notes) {
    return this.updateTaskFields(taskId, { notes: typeof notes === 'string' ? notes : '' });
  },

  async updateTaskArchive(taskIds, isArchived) {
    if (!supabaseClient || !this.currentUserId) {
      return false;
    }

    const ids = Array.isArray(taskIds) ? taskIds : [taskIds];
    if (ids.length === 0) return true;

    try {
      const { error } = await supabaseClient
        .from('tasks')
        .update({
          is_archived: Boolean(isArchived),
          updated_at: new Date().toISOString()
        })
        .in('id', ids)
        .eq('user_id', this.currentUserId);

      return !error;
    } catch {
      return false;
    }
  },

  async deleteTask(taskId) {
    if (!supabaseClient || !this.currentUserId) {
      return false;
    }

    try {
      const { error } = await supabaseClient
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', this.currentUserId);

      return !error;
    } catch {
      return false;
    }
  },

  // --- Sinkronisasi Realtime Antar Perangkat ---
  subscribeTasks(userId, onChange) {
    this.unsubscribeTasks();
    if (!supabaseClient || !userId || typeof onChange !== 'function') return;

    this.realtimeChannel = supabaseClient
      .channel(`lokawork-tasks-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          onChange({
            eventType: payload.eventType,
            task: payload.new && payload.new.id ? this.formatDbTask(payload.new) : null,
            oldId: payload.old?.id || null
          });
        }
      )
      .on('broadcast', { event: 'profile_updated' }, ({ payload }) => {
        if (payload?.displayName) {
          onChange({
            eventType: 'PROFILE_UPDATED',
            displayName: payload.displayName
          });
        }
      })
      .subscribe();
  },

  unsubscribeTasks() {
    if (supabaseClient && this.realtimeChannel) {
      try {
        supabaseClient.removeChannel(this.realtimeChannel);
      } catch {
        // Abaikan jika channel sudah tertutup
      }
      this.realtimeChannel = null;
    }
  }
};

// Ekspos ke window agar dapat diakses oleh app.js
window.taskDb = taskDb;
