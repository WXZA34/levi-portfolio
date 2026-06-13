import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Trash2, Upload, Plus, Save } from 'lucide-react';
import imageCompression from 'browser-image-compression';

export default function Admin() {
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [settings, setSettings] = useState({ 
    cv_url: '', 
    profile_picture_url: '',
    about_text: '',
    skills_concevoir: '',
    skills_verifier: '',
    hobbies_text: '',
    contact_email: '',
    contact_phone: '',
    contact_linkedin: '',
    hero_title: '',
    hero_subtitle: '',
    hero_description: '',
    stat1_number: '',
    stat1_label: '',
    stat2_number: '',
    stat2_label: '',
    stat3_number: '',
    stat3_label: ''
  });
  const [loading, setLoading] = useState(true);
  
  // States for Projects
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('SAE');
  const [tags, setTags] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [media1File, setMedia1File] = useState(null);
  const [media2File, setMedia2File] = useState(null);
  const [media3File, setMedia3File] = useState(null);
  const [media4File, setMedia4File] = useState(null);
  const [isUploadingProject, setIsUploadingProject] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [existingMediaUrls, setExistingMediaUrls] = useState({});

  // States for Experiences
  const [expDate, setExpDate] = useState('');
  const [expTitle, setExpTitle] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [isUploadingExp, setIsUploadingExp] = useState(false);

  // States for Settings
  const [cvFile, setCvFile] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [isUploadingSettings, setIsUploadingSettings] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: projData } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (projData) setProjects(projData);

    const { data: expData } = await supabase.from('experiences').select('*').order('created_at', { ascending: false });
    if (expData) setExperiences(expData);

    const { data: setData } = await supabase.from('settings').select('*').eq('id', 1).single();
    if (setData) setSettings(setData);

    setLoading(false);
  };

  const uploadFileToSupabase = async (file) => {
    if (file.size > 50 * 1024 * 1024) {
      throw new Error(`Le fichier ${file.name} dépasse la limite de 50 Mo. Veuillez utiliser un lien YouTube pour les longues vidéos.`);
    }

    let fileToUpload = file;
    if (file.type.startsWith('image/')) {
      try {
        fileToUpload = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true });
      } catch (error) {
        console.warn("Erreur de compression d'image:", error);
      }
    }

    const fileExt = fileToUpload.name.split('.').pop() || 'png';
    const fileName = `${Math.random()}.${fileExt}`;
    const { error } = await supabase.storage.from('portfolio-media').upload(fileName, fileToUpload);
    if (error) throw error;
    const { data } = supabase.storage.from('portfolio-media').getPublicUrl(fileName);
    return data.publicUrl;
  };

  // --- HANDLERS FOR PROJECTS ---
  const handleEditProject = (project) => {
    setEditingProjectId(project.id);
    setTitle(project.title);
    setDescription(project.description);
    setType(project.type || 'SAE');
    setTags(project.tags ? project.tags.join(', ') : '');
    setYoutubeUrl(project.youtube_embed_url || '');
    setExistingMediaUrls({
      m1: project.media1_url || project.image_url,
      m2: project.media2_url || project.video_url,
      m3: project.media3_url,
      m4: project.media4_url
    });
    setMedia1File(null); setMedia2File(null); setMedia3File(null); setMedia4File(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditProject = () => {
    setEditingProjectId(null);
    setTitle(''); setDescription(''); setTags(''); setYoutubeUrl('');
    setExistingMediaUrls({});
    setMedia1File(null); setMedia2File(null); setMedia3File(null); setMedia4File(null);
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setIsUploadingProject(true);

    try {
      let m1Url = existingMediaUrls.m1 || null;
      let m2Url = existingMediaUrls.m2 || null;
      let m3Url = existingMediaUrls.m3 || null;
      let m4Url = existingMediaUrls.m4 || null;

      if (media1File) m1Url = await uploadFileToSupabase(media1File);
      if (media2File) m2Url = await uploadFileToSupabase(media2File);
      if (media3File) m3Url = await uploadFileToSupabase(media3File);
      if (media4File) m4Url = await uploadFileToSupabase(media4File);

      const tagArray = tags.split(',').map(t => t.trim()).filter(t => t !== '');
      const projectData = { 
        title, 
        description, 
        type, 
        tags: tagArray, 
        media1_url: m1Url,
        media2_url: m2Url,
        media3_url: m3Url,
        media4_url: m4Url,
        youtube_embed_url: youtubeUrl || null 
      };

      if (editingProjectId) {
        await supabase.from('projects').update(projectData).eq('id', editingProjectId);
        alert("Projet mis à jour !");
      } else {
        await supabase.from('projects').insert([projectData]);
        alert("Projet ajouté !");
      }
      
      cancelEditProject();
      fetchData();
    } catch (err) {
      alert("Erreur: " + err.message);
    }
    setIsUploadingProject(false);
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm("Supprimer ce projet ?")) {
      await supabase.from('projects').delete().eq('id', id);
      fetchData();
    }
  };

  // --- HANDLERS FOR EXPERIENCES ---
  const handleExpSubmit = async (e) => {
    e.preventDefault();
    setIsUploadingExp(true);
    try {
      await supabase.from('experiences').insert([{ date: expDate, title: expTitle, company: expCompany, description: expDesc }]);
      setExpDate(''); setExpTitle(''); setExpCompany(''); setExpDesc('');
      fetchData();
      alert("Expérience ajoutée !");
    } catch (err) {
      alert("Erreur: " + err.message);
    }
    setIsUploadingExp(false);
  };

  const handleDeleteExp = async (id) => {
    if (window.confirm("Supprimer cette expérience ?")) {
      await supabase.from('experiences').delete().eq('id', id);
      fetchData();
    }
  };

  // --- HANDLERS FOR SETTINGS ---
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setIsUploadingSettings(true);
    try {
      let newCvUrl = settings.cv_url;
      let newProfilePicUrl = settings.profile_picture_url;

      if (cvFile) newCvUrl = await uploadFileToSupabase(cvFile);
      if (profilePicFile) newProfilePicUrl = await uploadFileToSupabase(profilePicFile);

      const updatedSettings = {
        id: 1,
        ...settings,
        cv_url: newCvUrl,
        profile_picture_url: newProfilePicUrl
      };

      const { error } = await supabase.from('settings').upsert(updatedSettings);
      if (error) throw error;
      
      setCvFile(null);
      setProfilePicFile(null);
      fetchData();
      alert("Paramètres mis à jour !");
    } catch (err) {
      alert("Erreur: " + err.message);
    }
    setIsUploadingSettings(false);
  };

  const handleSettingsChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', color: 'var(--text-main)', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '40px' }}>Panneau d'Administration</h1>

      {/* --- SECTION PARAMÈTRES GLOBAUX --- */}
      <div style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Paramètres du site</h2>
        <form onSubmit={handleSettingsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Mettre à jour le CV (PDF)</label>
              <input type="file" onChange={e => setCvFile(e.target.files[0])} accept=".pdf" style={{ width: '100%', padding: '8px' }} />
              {settings.cv_url && <a href={settings.cv_url} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: 'var(--accent)' }}>Voir le CV actuel</a>}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Mettre à jour la Photo de Profil</label>
              <input type="file" onChange={e => setProfilePicFile(e.target.files[0])} accept="image/*" style={{ width: '100%', padding: '8px' }} />
              {settings.profile_picture_url && <a href={settings.profile_picture_url} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: 'var(--accent)' }}>Voir la photo actuelle</a>}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>À propos de moi</label>
            <textarea value={settings.about_text || ''} onChange={e => handleSettingsChange('about_text', e.target.value)} rows="3" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
          </div>

          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px dashed var(--border-glass)' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '16px', color: 'var(--accent)' }}>Texte d'en-tête (Accueil)</h3>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Titre principal (Nom)</label>
                <input value={settings.hero_title || ''} onChange={e => handleSettingsChange('hero_title', e.target.value)} placeholder="Ex: Lévi-lucas Mbemba" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Sous-titre (Formation)</label>
                <input value={settings.hero_subtitle || ''} onChange={e => handleSettingsChange('hero_subtitle', e.target.value)} placeholder="Ex: Génie Électrique & Info Indus." type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Description d'accueil</label>
              <textarea value={settings.hero_description || ''} onChange={e => handleSettingsChange('hero_description', e.target.value)} placeholder="Ce portfolio présente mes projets..." rows="3" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
            </div>
          </div>

          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px dashed var(--border-glass)' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '16px', color: 'var(--accent)' }}>Chiffres clés (Statistiques)</h3>
            
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 1 : Nombre</label>
                <input value={settings.stat1_number || ''} onChange={e => handleSettingsChange('stat1_number', e.target.value)} placeholder="Ex: 03" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 1 : Texte</label>
                <input value={settings.stat1_label || ''} onChange={e => handleSettingsChange('stat1_label', e.target.value)} placeholder="Ex: Années de formation" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 2 : Nombre</label>
                <input value={settings.stat2_number || ''} onChange={e => handleSettingsChange('stat2_number', e.target.value)} placeholder="Ex: 12+" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 2 : Texte</label>
                <input value={settings.stat2_label || ''} onChange={e => handleSettingsChange('stat2_label', e.target.value)} placeholder="Ex: Projets réalisés" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 3 : Nombre</label>
                <input value={settings.stat3_number || ''} onChange={e => handleSettingsChange('stat3_number', e.target.value)} placeholder="Ex: 100%" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Boîte 3 : Texte</label>
                <input value={settings.stat3_label || ''} onChange={e => handleSettingsChange('stat3_label', e.target.value)} placeholder="Ex: Passion" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Compétences GEII (Concevoir)</label>
              <textarea value={settings.skills_concevoir || ''} onChange={e => handleSettingsChange('skills_concevoir', e.target.value)} rows="2" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Compétences GEII (Vérifier)</label>
              <textarea value={settings.skills_verifier || ''} onChange={e => handleSettingsChange('skills_verifier', e.target.value)} rows="2" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Centres d'intérêt</label>
            <textarea value={settings.hobbies_text || ''} onChange={e => handleSettingsChange('hobbies_text', e.target.value)} rows="2" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Email de contact</label>
              <input value={settings.contact_email || ''} onChange={e => handleSettingsChange('contact_email', e.target.value)} type="email" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Téléphone</label>
              <input value={settings.contact_phone || ''} onChange={e => handleSettingsChange('contact_phone', e.target.value)} type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Lien LinkedIn</label>
              <input value={settings.contact_linkedin || ''} onChange={e => handleSettingsChange('contact_linkedin', e.target.value)} type="url" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
          </div>

          <button disabled={isUploadingSettings} type="submit" style={{ padding: '12px', background: 'var(--accent)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <Save size={18} /> {isUploadingSettings ? "Enregistrement..." : "Sauvegarder tout"}
          </button>
        </form>
      </div>

      {/* --- SECTION EXPERIENCES --- */}
      <div style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Ajouter une Expérience (Parcours)</h2>
        <form onSubmit={handleExpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Date</label>
              <input required value={expDate} onChange={e=>setExpDate(e.target.value)} type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Titre</label>
              <input required value={expTitle} onChange={e=>setExpTitle(e.target.value)} type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Lieu</label>
              <input required value={expCompany} onChange={e=>setExpCompany(e.target.value)} type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Description</label>
            <textarea required value={expDesc} onChange={e=>setExpDesc(e.target.value)} rows="2" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
          </div>
          <button disabled={isUploadingExp} type="submit" style={{ padding: '12px', background: 'var(--black)', color: 'var(--cream)', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            {isUploadingExp ? "Enregistrement..." : <><Plus size={20} /> Ajouter l'expérience</>}
          </button>
        </form>

        <div style={{ marginTop: '24px' }}>
          {experiences.map(exp => (
            <div key={exp.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '8px', marginBottom: '8px', color: '#000' }}>
              <div><strong>{exp.date}</strong> - {exp.title} ({exp.company})</div>
              <button onClick={() => handleDeleteExp(exp.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
      </div>

      {/* --- SECTION PROJECTS --- */}
      <div style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>{editingProjectId ? "Modifier le Projet" : "Ajouter un Projet"}</h2>
        <form onSubmit={handleProjectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Titre</label>
              <input required value={title} onChange={e=>setTitle(e.target.value)} type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div style={{ width: '150px' }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Type</label>
              <select value={type} onChange={e=>setType(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}>
                <option value="SAE">SAÉ</option>
                <option value="TP">TP</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Description</label>
            <textarea required value={description} onChange={e=>setDescription(e.target.value)} rows="4" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}></textarea>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Tags</label>
            <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="Ex: C++, Arduino, IoT" type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Visuel 1 (Image/Vidéo)</label>
              <input type="file" onChange={e => setMedia1File(e.target.files[0])} accept="image/*,video/mp4" style={{ width: '100%', padding: '8px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Visuel 2 (Image/Vidéo)</label>
              <input type="file" onChange={e => setMedia2File(e.target.files[0])} accept="image/*,video/mp4" style={{ width: '100%', padding: '8px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Visuel 3 (Image/Vidéo)</label>
              <input type="file" onChange={e => setMedia3File(e.target.files[0])} accept="image/*,video/mp4" style={{ width: '100%', padding: '8px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Visuel 4 (Image/Vidéo)</label>
              <input type="file" onChange={e => setMedia4File(e.target.files[0])} accept="image/*,video/mp4" style={{ width: '100%', padding: '8px' }} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Lien YouTube (Optionnel)</label>
            <input value={youtubeUrl} onChange={e=>setYoutubeUrl(e.target.value)} placeholder="Ex: https://www.youtube.com/embed/..." type="text" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <button disabled={isUploadingProject} type="submit" style={{ flex: 1, padding: '16px', background: 'var(--black)', color: 'var(--cream)', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              {isUploadingProject ? "Enregistrement..." : <><Plus size={20} /> {editingProjectId ? "Mettre à jour" : "Ajouter le projet"}</>}
            </button>
            {editingProjectId && (
              <button type="button" onClick={cancelEditProject} style={{ padding: '16px', background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Projets Existants</h2>
      {loading ? <p>Chargement...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {projects.map(p => (
            <div key={p.id} style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>{p.title}</h3>
                <span style={{ fontSize: '11px', background: '#eee', padding: '4px 8px', borderRadius: '8px', color: '#000' }}>{p.type}</span>
              </div>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>{p.description.substring(0, 60)}...</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleEditProject(p)} style={{ padding: '8px 16px', background: '#e3f2fd', color: '#1565c0', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  Modifier
                </button>
                <button onClick={() => handleDeleteProject(p.id)} style={{ padding: '8px 16px', background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <a href="/" style={{ color: 'var(--accent)', textDecoration: 'none' }}>← Retour au portfolio</a>
      </div>
    </div>
  );
}
