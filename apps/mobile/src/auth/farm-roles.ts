const names = { owner: 'صاحب مزرعه', farm_expert: 'کارشناس مزرعه', storekeeper: 'انباردار' };

export function farmRoleNames(member: { role: keyof typeof names; hasStorekeeperRole?: boolean }) {
  return member.role === 'farm_expert' && member.hasStorekeeperRole
    ? [names.farm_expert, names.storekeeper]
    : [names[member.role]];
}
