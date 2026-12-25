-- Keep the oldest copy of each reaction so the unique index in the next migration can be built.
DELETE FROM "blog_reactions" a USING "blog_reactions" b
WHERE a."id" > b."id"
  AND a."blogSlug" = b."blogSlug"
  AND a."user_id" = b."user_id"
  AND a."emoji" = b."emoji";
