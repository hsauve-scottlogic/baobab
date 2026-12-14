import { TestBed } from '@angular/core/testing';
import { LocationService } from './location.service';

describe('LocationService', () => {
  beforeEach(() => localStorage.clear());

  const create = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(LocationService);
  };

  it('starts with no region', () => {
    expect(create().region()).toBeNull();
  });

  it('remembers the chosen region across visits', () => {
    create().setRegion('glasgow');
    const next = create();
    expect(next.regionId()).toBe('glasgow');
    expect(next.region()?.name).toBe('Glasgow');
  });

  it('ignores unknown region ids', () => {
    const service = create();
    service.setRegion('atlantis');
    expect(service.regionId()).toBeNull();
    expect(localStorage.getItem('baobab.region')).toBeNull();
  });

  it('clears the stored region', () => {
    const service = create();
    service.setRegion('leeds');
    service.setRegion(null);
    expect(create().regionId()).toBeNull();
  });
});
