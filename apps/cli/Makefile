NAME	=	tagazar

RM		=	rm -rf

DEBUG	=	1

EXTENSION	=	.cpp

SRC		=	$(wildcard $(addprefix sources/, *)$(EXTENSION))

NOM		=	$(basename $(notdir $(SRC)))

OBJ		=	$(addprefix objects/, $(addsuffix .o, $(NOM)))


ifeq ($(DEBUG), 1)
  CXXFLAGS	+=	-W -Wall -Wextra -pedantic -ansi
endif

CXXFLAGS	+=	-Iincludes/

all		:	tags obj $(NAME)

obj		:
			mkdir objects

# TAGS_H: chemin vers un tags.h pre-genere ( resolu depuis apps/cli ).
# Permet de compiler sans Node/pnpm ; sans TAGS_H, create-tags.sh (interactif)
# regenere le header via le workspace packages/tags.
tags	:
			@$(RM) includes/tags.h 2> /dev/null
ifeq ($(TAGS_H),)
			@./create-tags.sh
			@ln -sn ../node_modules/tags/dist/tags.h ./includes/tags.h
else
			@cp $(TAGS_H) ./includes/tags.h
endif


$(NAME)	:	$(OBJ)
			$(CXX) $(CXXFLAGS) -o $(NAME) $(OBJ)

objects/%.o	:	sources/%$(EXTENSION)
			$(CXX) $(CXXFLAGS) $(CPPFLAGS) -c -o $@ $<

install	:	re
			@sudo install -v -m 755 $(NAME) /usr/local/bin

clean	:
			$(RM) $(OBJ) objects includes/tags.h

fclean	:	clean
			$(RM) $(NAME)

re		:	fclean all

.PHONY	:	all clean fclean re obj tags
