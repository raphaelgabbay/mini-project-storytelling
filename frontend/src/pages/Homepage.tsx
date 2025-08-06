import React, { useEffect, useState } from 'react';
import { useAppDispatch, useStories, useUser, useIsAuthenticated } from '../app/hooks';
import { fetchStoriesStart, fetchStoriesSuccess, fetchStoriesFailure, setFilter } from '../features/stories/storiesSlice';
import { getAuthToken } from '../utils/auth';
import type { Story } from '../../../types';

const Homepage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { stories, isLoading, error, filters } = useStories();
  const user = useUser();
  const isAuthenticated = useIsAuthenticated();
  
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    dispatch(fetchStoriesStart());
    
    try {
      const response = await fetch('http://localhost:3001/api/stories');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch stories');
      }
      
      dispatch(fetchStoriesSuccess(data.stories));
    } catch (error) {
      dispatch(fetchStoriesFailure(error instanceof Error ? error.message : 'Failed to fetch stories'));
    }
  };

  const handleFilterChange = (showMyStories: boolean) => {
    dispatch(setFilter({ showMyStories }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    dispatch(setFilter({ searchTerm: value }));
  };

  const filteredStories = stories.filter(story => {
    const matchesSearch = story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         story.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMyStories = !filters.showMyStories || (user && story.author.id === user.id);
    
    return matchesSearch && matchesMyStories;
  });

  const handleLike = async (storyId: number) => {
    if (!isAuthenticated) {
      alert('Please login to like stories');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      alert('Authentication token not found');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/stories/${storyId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refresh stories to get updated like status
        fetchStories();
      }
    } catch (error) {
      console.error('Failed to like story:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <h1 className="text-4xl font-bold text-base-content">Storytelling Platform</h1>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="form-control">
              <input
                type="text"
                placeholder="Search stories..."
                className="input input-bordered w-full sm:w-64"
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
            
            {isAuthenticated && (
              <div className="form-control">
                <label className="label cursor-pointer">
                  <span className="label-text mr-2">My Stories Only</span>
                  <input
                    type="checkbox"
                    className="toggle toggle-primary"
                    checked={filters.showMyStories}
                    onChange={(e) => handleFilterChange(e.target.checked)}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-error mb-6">
            <span>{error}</span>
          </div>
        )}

        {filteredStories.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-base-content/70">
              {searchTerm || filters.showMyStories ? 'No stories found' : 'No stories available'}
            </h3>
            <p className="text-base-content/50 mt-2">
              {searchTerm || filters.showMyStories 
                ? 'Try adjusting your search or filters' 
                : 'Be the first to create a story!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story: Story) => (
              <div key={story.id} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
                <div className="card-body">
                  <h2 className="card-title text-lg">{story.title}</h2>
                  <p className="text-base-content/70 line-clamp-3">
                    {story.content.length > 150 
                      ? `${story.content.substring(0, 150)}...` 
                      : story.content}
                  </p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <div className="avatar placeholder">
                        <div className="bg-neutral text-neutral-content rounded-full w-8">
                          <span className="text-xs">{story.author.username.charAt(0).toUpperCase()}</span>
                        </div>
                      </div>
                      <span className="text-sm text-base-content/70">{story.author.username}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleLike(story.id)}
                        className={`btn btn-sm ${story.is_liked ? 'btn-primary' : 'btn-ghost'}`}
                        disabled={!isAuthenticated}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                        {story.likes_count || 0}
                      </button>
                    </div>
                  </div>
                  
                  <div className="card-actions justify-end mt-4">
                    <a href={`/story/${story.id}`} className="btn btn-primary btn-sm">
                      Read More
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Homepage; 