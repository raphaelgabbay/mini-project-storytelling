import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useIsAuthenticated } from '../app/hooks';
import { setCurrentStory } from '../features/stories/storiesSlice';
import { getAuthToken } from '../utils/auth';
import type { Story, Comment } from '../../../types';

const StoryViewer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const isAuthenticated = useIsAuthenticated();
  
  const [story, setStory] = useState<Story | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchStory();
      fetchComments();
    }
  }, [id]);

  const fetchStory = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/stories/${id}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch story');
      }
      
      setStory(data.story);
      dispatch(setCurrentStory(data.story));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to fetch story');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/stories/${id}/comments`);
      const data = await response.json();
      
      if (response.ok) {
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      alert('Please login to like stories');
      return;
    }

    if (!story) return;

    const token = getAuthToken();
    if (!token) {
      alert('Authentication token not found');
      return;
    }

    try {
      const method = story.is_liked ? 'DELETE' : 'POST';
      const response = await fetch(`http://localhost:3001/api/stories/${story.id}/like`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Update story like status locally
        setStory(prev => prev ? {
          ...prev,
          is_liked: !prev.is_liked,
          likes_count: prev.is_liked 
            ? Math.max(0, (prev.likes_count || 0) - 1)
            : (prev.likes_count || 0) + 1
        } : null);
      }
    } catch (error) {
      console.error('Failed to like/unlike story:', error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim() || !isAuthenticated) return;

    const token = getAuthToken();
    if (!token) {
      alert('Authentication token not found');
      return;
    }

    setIsSubmittingComment(true);
    
    try {
      const response = await fetch(`http://localhost:3001/api/stories/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: newComment,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNewComment('');
        // Add new comment to the list
        setComments(prev => [data.comment, ...prev]);
      } else {
        alert(data.message || 'Failed to add comment');
      }
    } catch (error) {
      alert('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-error mb-4">Story Not Found</h2>
          <p className="text-base-content/70 mb-4">{error || 'The story you are looking for does not exist.'}</p>
          <a href="/" className="btn btn-primary">Back to Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Story Header */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="avatar placeholder">
                    <div className="bg-neutral text-neutral-content rounded-full w-12">
                      <span className="text-lg">{story.author.username.charAt(0).toUpperCase()}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold">{story.author.username}</h3>
                    <p className="text-sm text-base-content/70">
                      {new Date(story.created_at || '').toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={handleLike}
                  className={`btn ${story.is_liked ? 'btn-primary' : 'btn-ghost'}`}
                  disabled={!isAuthenticated}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  {story.likes_count || 0}
                </button>
              </div>
              
              <h1 className="text-3xl font-bold mb-4">{story.title}</h1>
              
              <div className="prose max-w-none">
                <p className="text-base-content/80 leading-relaxed whitespace-pre-wrap">
                  {story.content}
                </p>
              </div>
            </div>
          </div>

          {/* Contributors Section */}
          {story.contributors && story.contributors.length > 0 && (
            <div className="card bg-base-100 shadow-xl mb-8">
              <div className="card-body">
                <h2 className="card-title text-xl mb-4">Contributors</h2>
                <div className="flex flex-wrap gap-3">
                  {story.contributors.map((contributor) => (
                    <div key={contributor.id} className="flex items-center gap-2 bg-base-200 px-3 py-2 rounded-full">
                      <div className="avatar placeholder">
                        <div className="bg-neutral text-neutral-content rounded-full w-6">
                          <span className="text-xs">{contributor.username.charAt(0).toUpperCase()}</span>
                        </div>
                      </div>
                      <span className="text-sm">{contributor.username}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-xl mb-4">
                Comments ({comments.length})
              </h2>
              
              {/* Add Comment Form */}
              {isAuthenticated && (
                <form onSubmit={handleSubmitComment} className="mb-6">
                  <div className="form-control">
                    <textarea
                      className="textarea textarea-bordered h-24"
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className={`btn btn-primary mt-2 ${isSubmittingComment ? 'loading' : ''}`}
                    disabled={isSubmittingComment || !newComment.trim()}
                  >
                    {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </form>
              )}
              
              {!isAuthenticated && (
                <div className="alert alert-info mb-6">
                  <span>Please <a href="/login" className="link">login</a> to add a comment.</span>
                </div>
              )}
              
              {/* Comments List */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-base-content/50 text-center py-8">No comments yet. Be the first to comment!</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="border-b border-base-300 pb-4 last:border-b-0">
                      <div className="flex items-start gap-3">
                        <div className="avatar placeholder">
                          <div className="bg-neutral text-neutral-content rounded-full w-8">
                            <span className="text-xs">{comment.author.username.charAt(0).toUpperCase()}</span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{comment.author.username}</span>
                            <span className="text-xs text-base-content/50">
                              {new Date(comment.created_at || '').toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-base-content/80">{comment.content}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryViewer; 