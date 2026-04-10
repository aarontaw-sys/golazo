import { motion } from 'framer-motion';

export default function VideoPlayer({ url }) {
  // Extract YouTube video ID
  let videoId = '';
  try {
    const urlObj = new URL(url);
    videoId = urlObj.searchParams.get('v') || urlObj.pathname.split('/').pop();
  } catch {
    videoId = url;
  }

  if (!videoId) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="border-t border-white/[0.06]"
    >
      <div className="aspect-video w-full">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
          title="Goal video"
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </motion.div>
  );
}
