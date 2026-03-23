export const shortenUUID = (uuid) => {
  if (!uuid || typeof uuid !== 'string' || uuid.length < 10) return uuid;
  return `${uuid.substring(0, 6)}...${uuid.substring(uuid.length - 4)}`;
};

export const formatTableRef = (uuid, tables = [], rooms = []) => {
  if (!uuid) return 'N/A';
  
  // Check tables
  const table = tables.find(t => t._id === uuid);
  if (table) return `Table ${table.number}`;
  
  // Check rooms
  const room = rooms.find(r => r._id === uuid || (r.roomNumber && r.roomNumber.toString() === uuid));
  if (room) return `Room ${room.roomNumber}`;

  return shortenUUID(uuid);
};

export const formatFriendlyReason = (reason, tables = [], rooms = []) => {
  if (!reason) return '';
  
  // Look for MongoDB-like ObjectId (24 hex chars)
  const uuidRegex = /\(?([a-f\d]{24})\)?/gi;
  return reason.replace(uuidRegex, (match, uuid) => {
    const ref = formatTableRef(uuid, tables, rooms);
    return match.includes('(') ? `(${ref})` : ref;
  });
};
