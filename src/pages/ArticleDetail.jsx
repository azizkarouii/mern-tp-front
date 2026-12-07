import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    async function fetchOne() {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch {
        setArticle(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]);

  const handleDelete = async () => {
    await api.delete(`/articles/${id}`);
    navigate('/articles');
  };

  const handleResumer = async () => {
    try {
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.title, contenu: article.content });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } finally {
      setLoadingAI(false);
    }
  };

  if (loading) return <p>Chargement...</p>;

  if (!article) {
    return (
      <div style={{ background: '#fef2f2', padding: '20px', borderRadius: '8px', color: '#b91c1c' }}>
        <h3>Article #{id} introuvable.</h3>
        <Link to="/articles" style={{ color: '#2563eb', display: 'inline-block', marginTop: '10px' }}>&larr; Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <span className="badge">{article.categorie}</span>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.title}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.author?.name}</strong> &bull; ID #{article._id}</p>
      <p style={{ lineHeight: 1.7, color: '#1e293b' }}>{article.content}</p>
      <button type="button" onClick={handleResumer} disabled={loadingAI} style={{ marginTop: '16px', padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#7c3aed', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
        {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
      </button>
      {synthese && (
        <div style={{ marginTop: '14px', padding: '14px', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <strong>Synthese Express ({synthese.tempsLecture} min de lecture)</strong>
          <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
            {synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}
          </ul>
        </div>
      )}
      <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
        <Link to="/articles" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>&larr; Retour a la liste</Link>
        <button onClick={handleDelete} style={{ marginLeft: '16px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #b91c1c', background: 'white', color: '#b91c1c', cursor: 'pointer' }}>
          Supprimer
        </button>
      </div>
    </article>
  );
}
