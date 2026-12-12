import { kindLabel, platformLabel, statusLabel, typeLabel } from './project-labels';

describe('project labels', () => {
  it('names every status', () => {
    expect(statusLabel('published')).toBe('Published');
    expect(statusLabel('in-development')).toBe('In development');
    expect(statusLabel('archived')).toBe('Archived');
  });

  it('names every kind', () => {
    expect(kindLabel('mobile-app')).toBe('Mobile app');
    expect(kindLabel('web-app')).toBe('Web app');
    expect(kindLabel('developer-tool')).toBe('Developer tool');
  });

  it('names every type of entry', () => {
    expect(typeLabel('project')).toBe('Project');
    expect(typeLabel('article')).toBe('Article');
  });

  it('names every platform with its product name', () => {
    expect(platformLabel('android')).toBe('Android');
    expect(platformLabel('ios')).toBe('iOS');
    expect(platformLabel('web')).toBe('Web');
    expect(platformLabel('cli')).toBe('CLI');
    expect(platformLabel('github-actions')).toBe('GitHub Actions');
    expect(platformLabel('claude-code')).toBe('Claude Code');
  });
});
