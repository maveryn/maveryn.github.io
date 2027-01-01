# Prepare the interactive bibliography from the same BibTeX source used by Jekyll Scholar.
require "bibtex"

module Journal
  CITATION_FIELDS = %w[title author booktitle journal school pages volume number publisher year doi url note].freeze

  def self.publications(site)
    config = site.data.fetch("journal")
    selected = config.fetch("selected")
    entries = BibTeX.open(site.in_source_dir("_bibliography", "papers.bib"), parse_names: false).entries
    ids = entries.keys.map(&:to_s)
    raise "Update the areas in _data/journal.yml" unless config.fetch("areas").keys.sort == ids.sort
    raise "Unknown selected or PDF entry" unless ((selected + config.fetch("pdfs").keys) - ids).empty?

    entries.values.map do |entry|
      id = entry.key.to_s
      fields = entry.fields.transform_keys(&:to_s).transform_values(&:to_s)
      raise "Missing summary for #{id}" if fields["abstract"].to_s.strip.empty?
      raise "Check selected flag for #{id}" unless (fields["selected"] == "true") == selected.include?(id)

      citation = fields.slice(*CITATION_FIELDS)
      if fields["arxiv"] && !fields["doi"] && !fields["pdf"]
        citation.merge!("eprint" => fields["arxiv"], "archivePrefix" => "arXiv")
      end
      lines = citation.map { |name, value| "  #{name} = {#{value}}" }
      fields["bib"] = "@#{entry.type}{#{id},\n#{lines.join(",\n")}\n}"
      fields["title"] = fields.fetch("title").delete("{}")
      if (pdf = config["pdfs"][id])
        path = "assets/pdf/papers/#{pdf}"
        raise "Missing #{path}" unless File.file?(site.in_source_dir(path))
        fields["local_pdf"] = "/#{path}"
      end
      fields.merge("id" => id, "areas" => config["areas"][id], "rank" => (selected.index(id) || -1) + 1)
    end
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  site.data["journal_publications"] = Journal.publications(site)
  site.data["journal_posts"] = site.data.fetch("journal").fetch("posts").map do |post|
    article = site.data.fetch(post.fetch("slug")).fetch("posts").first
    post.merge(article.slice("title", "deck", "minutes"))
  end
end
